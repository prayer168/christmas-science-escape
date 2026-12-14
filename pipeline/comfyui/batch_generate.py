"""
ComfyUI 本機自動化批次生成腳本（支援 Flux / Flux Kontext / Wan 2.2 / LTX-Video）
本機環境：D:\\ComfyUI\\ComfyUI_windows_portable（RTX 5060 Ti 16GB VRAM）
啟動 ComfyUI 後執行：
    python pipeline/comfyui/batch_generate.py --workflow workflow_api.json --out pipeline/output/comfyui
"""

from __future__ import annotations

import argparse
import json
import time
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

COMFY_HOST = "http://127.0.0.1:8188"


def upload_reference_image(image_path: Path, host: str = COMFY_HOST) -> str:
    """透過 multipart/form-data 上傳風格聖經（Style Bible）參考圖至 ComfyUI input 目錄。"""
    boundary = f"----ComfyBoundary{uuid.uuid4().hex}"
    data = image_path.read_bytes()
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="image"; filename="{image_path.name}"\r\n'
        f"Content-Type: image/png\r\n\r\n"
    ).encode("utf-8") + data + f"\r\n--{boundary}--\r\n".encode("utf-8")

    req = urllib.request.Request(
        f"{host}/upload/image",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        result = json.loads(resp.read().decode("utf-8"))
        return result["name"]


def queue_prompt(workflow: dict, client_id: str, host: str = COMFY_HOST) -> str:
    payload = json.dumps({"prompt": workflow, "client_id": client_id}).encode("utf-8")
    req = urllib.request.Request(
        f"{host}/prompt",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))["prompt_id"]


def wait_for_history(prompt_id: str, host: str = COMFY_HOST, timeout_sec: int = 600) -> dict:
    start = time.time()
    while time.time() - start < timeout_sec:
        with urllib.request.urlopen(f"{host}/history/{prompt_id}", timeout=30) as resp:
            history = json.loads(resp.read().decode("utf-8"))
            if prompt_id in history:
                return history[prompt_id]
        time.sleep(1.5)
    raise TimeoutError(f"ComfyUI prompt {prompt_id} timed out after {timeout_sec}s")


def download_outputs(history_item: dict, out_dir: Path, host: str = COMFY_HOST) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    saved: list[Path] = []
    for node_output in history_item.get("outputs", {}).values():
        for bucket in ("images", "gifs", "videos"):
            for item in node_output.get(bucket, []):
                params = urllib.parse.urlencode(
                    {
                        "filename": item["filename"],
                        "subfolder": item.get("subfolder", ""),
                        "type": item.get("type", "output"),
                    }
                )
                dest = out_dir / item["filename"]
                urllib.request.urlretrieve(f"{host}/view?{params}", dest)
                saved.append(dest)
    return saved


def main() -> None:
    parser = argparse.ArgumentParser(description="ComfyUI 本機 API 批次產圖／產片驅動腳本")
    parser.add_argument("--workflow", type=Path, required=True, help="從 ComfyUI 匯出的 API 格式 JSON")
    parser.add_argument("--style-ref", type=Path, default=None, help="選用：聖誕風格聖經參考圖")
    parser.add_argument("--prompt-node", type=str, default=None, help="要動態替換正向提示詞的節點 ID")
    parser.add_argument("--prompt-text", type=str, default=None, help="自訂聖誕場景提示詞")
    parser.add_argument("--out", type=Path, default=Path("pipeline/output/comfyui"))
    args = parser.parse_args()

    workflow = json.loads(args.workflow.read_text(encoding="utf-8"))
    if args.style_ref and args.style_ref.exists():
        uploaded_name = upload_reference_image(args.style_ref)
        print(f"[ComfyUI] 已上傳風格參考圖：{uploaded_name}")

    if args.prompt_node and args.prompt_text and args.prompt_node in workflow:
        workflow[args.prompt_node]["inputs"]["text"] = args.prompt_text

    client_id = uuid.uuid4().hex
    prompt_id = queue_prompt(workflow, client_id)
    print(f"[ComfyUI] 已送出任務 prompt_id={prompt_id}，等待算圖完成...")
    history_item = wait_for_history(prompt_id)
    files = download_outputs(history_item, args.out)
    print(f"[ComfyUI] 完成！共下載 {len(files)} 個檔案至 {args.out}")


if __name__ == "__main__":
    main()
