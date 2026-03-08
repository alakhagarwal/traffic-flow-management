from fastapi import FastAPI, UploadFile, File, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import cv2
import os
import tempfile
import base64
import uuid
from typing import List, Dict, Any

from detector import detect_vehicles
from signal_controller import calculate_signal_time
from emergency import emergency_override
from context_generator import generate_context
import traffic_predictor_lstm


app = FastAPI(title="AI Traffic Optimizer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root() -> Dict[str, str]:
    return {"status": "ok", "message": "AI Traffic Optimizer backend is running"}


def _calculate_density(vehicle_count: int) -> str:

    if vehicle_count < 5:
        return "Low"
    if vehicle_count < 15:
        return "Moderate"
    if vehicle_count < 30:
        return "High"
    return "Very High"


@app.post("/analyze-video")
async def analyze_video(file: UploadFile = File(...)) -> Dict[str, Any]:

    if file.content_type not in ("video/mp4", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Only MP4 video files are supported.")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        contents = await file.read()
        tmp.write(contents)
        temp_path = tmp.name

    traffic_predictor_lstm.history = []

    cap = cv2.VideoCapture(temp_path)

    if not cap.isOpened():
        os.remove(temp_path)
        raise HTTPException(status_code=400, detail="Could not read video file.")

    frames: List[Dict[str, Any]] = []

    frame_index = 0
    total_vehicle_count = 0
    max_vehicle_count = 0
    total_green_time = 0
    any_emergency = False

    try:

        while cap.isOpened():

            ret, frame = cap.read()

            if not ret:
                break

            frame_index += 1

            frame = cv2.resize(frame, (720, 480))

            vehicle_count, ambulance_detected, _ = detect_vehicles(frame)

            green_time = calculate_signal_time(vehicle_count)

            emergency = emergency_override(ambulance_detected)

            predicted_traffic = traffic_predictor_lstm.predict_traffic(vehicle_count)

            context = generate_context(vehicle_count, green_time, emergency)

            density = _calculate_density(vehicle_count)

            frames.append(
                {
                    "index": frame_index,
                    "vehicle_count": vehicle_count,
                    "green_time": green_time,
                    "emergency": emergency,
                    "predicted_traffic": int(predicted_traffic),
                    "density": density,
                    "context": context,
                }
            )

            total_vehicle_count += vehicle_count
            max_vehicle_count = max(max_vehicle_count, vehicle_count)
            total_green_time += green_time
            any_emergency = any_emergency or emergency

    finally:

        cap.release()
        os.remove(temp_path)

    if not frames:
        raise HTTPException(status_code=400, detail="No frames were processed from the video.")

    avg_vehicle_count = total_vehicle_count / len(frames)
    avg_green_time = total_green_time / len(frames)

    summary = {
        "total_frames": len(frames),
        "average_vehicle_count": avg_vehicle_count,
        "max_vehicle_count": max_vehicle_count,
        "average_green_time": avg_green_time,
        "emergency_detected": any_emergency,
    }

    return {"summary": summary, "frames": frames}


_uploaded_videos: Dict[str, str] = {}


@app.post("/upload-video-live")
async def upload_video_live(file: UploadFile = File(...)) -> Dict[str, str]:

    if file.content_type not in ("video/mp4", "application/octet-stream"):
        raise HTTPException(status_code=400, detail="Only MP4 video files are supported.")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        contents = await file.read()
        tmp.write(contents)
        temp_path = tmp.name

    video_id = uuid.uuid4().hex
    _uploaded_videos[video_id] = temp_path

    return {"video_id": video_id}


@app.websocket("/ws/analyze/{video_id}")
async def websocket_analyze(websocket: WebSocket, video_id: str) -> None:

    await websocket.accept()

    temp_path = _uploaded_videos.get(video_id)

    if not temp_path or not os.path.exists(temp_path):
        await websocket.send_json(
            {"type": "error", "detail": "Invalid or expired video_id."}
        )
        await websocket.close()
        return

    traffic_predictor_lstm.history = []

    cap = cv2.VideoCapture(temp_path)

    if not cap.isOpened():
        await websocket.send_json(
            {"type": "error", "detail": "Could not read video file on server."}
        )
        await websocket.close()
        return

    frame_index = 0
    total_vehicle_count = 0
    max_vehicle_count = 0
    total_green_time = 0
    any_emergency = False

    try:

        while cap.isOpened():

            try:
                ret, frame = cap.read()
            except Exception:
                break

            if not ret:
                break

            frame_index += 1

            frame = cv2.resize(frame, (720, 480))

            vehicle_count, ambulance_detected, annotated_frame = detect_vehicles(frame)

            green_time = calculate_signal_time(vehicle_count)

            emergency = emergency_override(ambulance_detected)

            predicted_traffic = traffic_predictor_lstm.predict_traffic(vehicle_count)

            context = generate_context(vehicle_count, green_time, emergency)

            density = _calculate_density(vehicle_count)

            total_vehicle_count += vehicle_count
            max_vehicle_count = max(max_vehicle_count, vehicle_count)
            total_green_time += green_time
            any_emergency = any_emergency or emergency

            success, buffer = cv2.imencode(".jpg", annotated_frame)

            if not success:
                continue

            frame_b64 = base64.b64encode(buffer).decode("utf-8")

            message = {
                "type": "frame",
                "index": frame_index,
                "vehicle_count": vehicle_count,
                "green_time": green_time,
                "emergency": emergency,
                "predicted_traffic": int(predicted_traffic),
                "density": density,
                "context": context,
                "frame_jpeg": f"data:image/jpeg;base64,{frame_b64}",
            }

            try:
                await websocket.send_json(message)
            except WebSocketDisconnect:
                break

    finally:

        cap.release()

        try:
            os.remove(temp_path)
        except OSError:
            pass

        _uploaded_videos.pop(video_id, None)

    if frame_index == 0:
        try:
            await websocket.send_json(
                {"type": "error", "detail": "No frames were processed from the video."}
            )
        except WebSocketDisconnect:
            pass

        await websocket.close()
        return

    avg_vehicle_count = total_vehicle_count / frame_index
    avg_green_time = total_green_time / frame_index

    summary = {
        "total_frames": frame_index,
        "average_vehicle_count": avg_vehicle_count,
        "max_vehicle_count": max_vehicle_count,
        "average_green_time": avg_green_time,
        "emergency_detected": any_emergency,
    }

    try:
        await websocket.send_json({"type": "summary", "summary": summary})
    except WebSocketDisconnect:
        pass

    await websocket.close()