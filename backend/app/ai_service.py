import json
import google.generativeai as genai
from app.config import get_settings

settings = get_settings()
model = None

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    try:
        # Lấy danh sách model
        all_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        available_models = [m for m in all_models if 'tts' not in m.lower()]
        
        # ÉP CHỈ DÙNG CÁC MODEL FLASH (Siêu nhanh, phản hồi tức thì)
        chosen_model = None
        for preferred in ['models/gemini-1.5-flash', 'models/gemini-1.5-flash-latest', 'models/gemini-1.5-flash-001']:
            if preferred in available_models:
                chosen_model = preferred
                break
        
        # Nếu vẫn không tìm thấy, lấy đại một model có chữ "flash"
        if not chosen_model:
            for m in available_models:
                if 'flash' in m.lower():
                    chosen_model = m
                    break

        if chosen_model:
            print(f"✅ Đã kết nối thành công với AI Model TỐC ĐỘ CAO: {chosen_model}")
            model = genai.GenerativeModel(
                chosen_model,
                system_instruction=(
                    "Bạn là StudyMate AI - trợ lý học tập cho học sinh lớp 11A3. "
                    "Hãy trả lời đầy đủ ý, rõ ràng, có thể dùng gạch đầu dòng nếu cần. "
                    "Tuyệt đối không được bỏ lửng câu trả lời."
                ),
                generation_config=genai.GenerationConfig(
                    max_output_tokens=1000, # Tăng lên 1000 để AI viết được dài hơn, không bị cụt
                    temperature=0.7,
                )
            )
    except Exception as e:
        print(f"❌ Lỗi khi khởi tạo AI: {e}")

def chat_with_ai(message: str, history: list = None) -> str:
    if model is None:
        return _fallback_reply()
    try:
        hist = []
        # Lấy 6 lượt chat gần nhất để AI hiểu ngữ cảnh tốt hơn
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