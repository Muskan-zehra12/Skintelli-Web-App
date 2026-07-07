import os
from datetime import datetime

import cv2
import numpy as np
import torch


def find_last_conv_layer(torch_model):
    last_conv = None

    for module in torch_model.modules():
        if isinstance(module, torch.nn.Conv2d):
            last_conv = module

    if last_conv is None:
        raise RuntimeError("No Conv2d layer found for Grad-CAM.")

    return last_conv


def collect_tensors(output):
    tensors = []

    if isinstance(output, torch.Tensor):
        tensors.append(output)

    elif isinstance(output, (list, tuple)):
        for item in output:
            tensors.extend(collect_tensors(item))

    elif isinstance(output, dict):
        for item in output.values():
            tensors.extend(collect_tensors(item))

    return tensors


def get_logits_from_output(output):
    tensors = collect_tensors(output)

    # YOLO classification output is usually [batch, classes]
    grad_tensors = [
        t for t in tensors
        if isinstance(t, torch.Tensor) and t.requires_grad
    ]

    for t in grad_tensors:
        if t.ndim == 2 and t.shape[0] == 1:
            return t

    for t in grad_tensors:
        if t.shape[0] == 1:
            return t.reshape(1, -1)

    raise RuntimeError(
        "Could not find classification logits with gradients. "
        "Please confirm this is a YOLO classification model."
    )


def generate_gradcam(yolo_model, image_path, output_dir="outputs/heatmaps", img_size=512):
    os.makedirs(output_dir, exist_ok=True)

    torch_model = yolo_model.model
    torch_model.eval()

    # Grad-CAM needs gradients
    for param in torch_model.parameters():
        param.requires_grad_(True)

    device = next(torch_model.parameters()).device
    target_layer = find_last_conv_layer(torch_model)

    saved_activation = {"value": None}

    def forward_hook(module, input_data, output_data):
        # Do NOT use register_full_backward_hook here.
        # YOLO has inplace ops, and full_backward_hook can trigger:
        # "Output 0 of BackwardHookFunctionBackward is a view and is being modified inplace"
        if isinstance(output_data, torch.Tensor):
            cloned = output_data.clone()
            cloned.retain_grad()
            saved_activation["value"] = cloned
            return cloned

        return output_data

    handle = target_layer.register_forward_hook(forward_hook)

    try:
        original_bgr = cv2.imread(image_path)

        if original_bgr is None:
            raise FileNotFoundError(f"Image not found or unreadable: {image_path}")

        original_h, original_w = original_bgr.shape[:2]

        rgb = cv2.cvtColor(original_bgr, cv2.COLOR_BGR2RGB)
        resized = cv2.resize(rgb, (img_size, img_size))

        img = resized.astype(np.float32) / 255.0
        input_tensor = torch.from_numpy(img).permute(2, 0, 1).unsqueeze(0)
        input_tensor = input_tensor.to(device)
        input_tensor.requires_grad_(True)

        torch_model.zero_grad(set_to_none=True)

        with torch.enable_grad():
            output = torch_model(input_tensor)
            logits = get_logits_from_output(output)

            class_id = int(torch.argmax(logits, dim=1).item())
            score = logits[:, class_id].sum()
            score.backward()

        activation = saved_activation["value"]

        if activation is None:
            raise RuntimeError("Grad-CAM forward hook did not capture activation.")

        gradient = activation.grad

        if gradient is None:
            raise RuntimeError("Grad-CAM gradient was not captured.")

        activation = activation.detach()
        gradient = gradient.detach()

        weights = torch.mean(gradient, dim=(2, 3), keepdim=True)
        cam = torch.sum(weights * activation, dim=1).squeeze()

        cam = torch.relu(cam)
        cam = cam.cpu().numpy()

        cam = cam - np.min(cam)
        cam = cam / (np.max(cam) + 1e-8)

        cam = cv2.resize(cam, (original_w, original_h))

        heatmap = cv2.applyColorMap(np.uint8(255 * cam), cv2.COLORMAP_JET)
        overlay = cv2.addWeighted(original_bgr, 0.55, heatmap, 0.45, 0)

        filename = f"gradcam_{datetime.now().strftime('%Y%m%d_%H%M%S')}.png"
        output_path = os.path.abspath(os.path.join(output_dir, filename))

        cv2.imwrite(output_path, overlay)

        return output_path

    finally:
        handle.remove()
