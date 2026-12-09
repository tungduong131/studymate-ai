import json
import google.generativeai as genai
from app.config import get_settings

settings = get_settings()
model = None

# Tự động tìm model phù hợp nhất
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    try:
        # 1. Lấy danh sách tất cả các model khả dụng
        all_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        
        # 2. Lọc bỏ các model TTS (Text-to-Speech) và các model không hỗ trợ chat
        available_models = [m for m in all_models if 'tts' not in m.lower()]
        
        # 3. Ưu tiên chọn các model chat xịn nhất có sẵn
        chosen_model = None
        for preferred in ['models/gemini-1.5-flash-latest', 'models/gemini-1.5-flash', 'models/gemini-2.0-flash', 'models/gemini-1.5-pro', 'models/gemini-pro']:
            if preferred in available_models:
                chosen_model = preferred
                break
        
        # 4. Nếu không có model nào trong danh sách ưu tiên, lấy model chat đầu tiên tìm thấy
        if not chosen_model and available_models:
            chosen_model = available_models[0]

        if chosen_model:
            print(f"✅ Đã kết nối thành công với AI Model: {chosen_model}")
            model = genai.GenerativeModel(
                chosen_model,
                system_instruction=(
                    "Bạn là StudyMate AI - trợ lý học tập thông minh cho học sinh THPT Việt Nam lớp 11A3. "
                    "Giải thích bài học, đưa ví dụ, mẹo ghi nhớ. Trả lời ngắn gọn, thân thiện, tiếng Việt."
                ),
            )
    except Exception as e:
        print(f"❌ Lỗi khi khởi tạo AI: {e}")


def chat_with_ai(message: str, history: list = None) -> str:
    if model is None:
        return _fallback_reply()
    try:
        hist = []
        for h in (history or [])[-6:]:
            role = "user" if h["role"] == "user" else "model"
            hist.append({"role": role, "parts": [h["content"]]})
        chat = model.start_chat(history=hist)
        return chat.send_message(message).text
    except Exception as e:
        return f"⚠️ Lỗi AI: {e}. {_fallback_reply()}"

def _fallback_reply() -> str:
    return ("Mình đang offline. Thử Pomodoro: học 25 phút, nghỉ 5 phút nhé!")

def generate_study_plan(subject: str, goal: str) -> dict:
    if model is None:
        return _fallback_plan(subject, goal)
    prompt = (
        f"Tạo kế hoạch học tập 7 ngày cho môn {subject}, mục tiêu: {goal}. "
        'Trả về JSON thuần: {"schedule":[{"day":"Thứ 2","time":"19:00-20:30","task":"..."}],"tips":["...","..."]}'
    )
    try:
        text = model.generate_content(prompt).text.strip().strip("`").replace("json", "", 1).strip()
        return json.loads(text)
    except Exception:
        return _fallback_plan(subject, goal)

def _fallback_plan(subject: str, goal: str) -> dict:
    days = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"]
    return {
        "schedule": [{"day": d, "time": "19:00-20:30",
                      "task": f"Ôn {subject}: {goal[:50]}"} for d in days],
        "tips": ["Pomodoro 25/5", "Sơ đồ tư duy", "Tự kiểm tra cuối tuần"],
    }