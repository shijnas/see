import urllib.request
import json
import time
import os

url = 'http://127.0.0.1:8420/api/generate/'
payload = json.dumps({
    'prompt': 'A majestic orange cat eating pizza in a cozy restaurant',
    'model_id': 'cogvideox-2b',
    'num_inference_steps': 30,
    'enhance_prompt': False
}).encode('utf-8')

req = urllib.request.Request(url, data=payload, headers={'Content-Type': 'application/json'})

print("[1] Sending POST /api/generate/ ...")
try:
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode('utf-8'))
        print(f"[2] Backend Response: {res}")
        task_id = res['task_id']

    print(f"[3] Tracking task {task_id} progress...")
    for i in range(50):
        time.sleep(0.15)
        status_url = f"http://127.0.0.1:8420/api/generate/{task_id}"
        with urllib.request.urlopen(status_url) as s_resp:
            st = json.loads(s_resp.read().decode('utf-8'))
            print(f"    -> Progress: Step {st['current_step']}/{st['total_steps']} ({st['progress']*100:.1f}%) | Status: {st['status']}")
            if st['status'] == 'completed':
                print(f"[4] Generation Complete!")
                print(f"    - Output URL Path: {st['output_path']}")
                print(f"    - Thumbnail URL Path: {st['thumbnail_path']}")
                
                # Check file existence on disk
                disk_path = f"data/outputs/{task_id}.mp4"
                if os.path.exists(disk_path):
                    size = os.path.getsize(disk_path)
                    print(f"    - File verified on disk: {disk_path} ({size} bytes)")
                else:
                    print(f"    - WARNING: File not found on disk at {disk_path}")
                break
            elif st['status'] == 'failed':
                print(f"[ERROR] Task failed: {st.get('error_message')}")
                break
except Exception as e:
    print(f"[ERROR] Request failed: {e}")
