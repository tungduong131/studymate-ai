import json
import google.generativeai as genai
from app.config import get_settings

settings = get_settings()
model = None

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    try:
        all_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        available_models = [m for m in all_models if 'tts' not in m.lower()]
        
        chosen_model = None
        for preferred in ['models/gemini-1.5-flash', 'models/gemini-1.5-flash-latest', 'models/gemini-1.5-flash-001']:
            if preferred in available_models:
                chosen_model = preferred
                break
        
        if not chosen_model:
            for m in available_models:
                if 'flash' in m.lower():
                    chosen_model = m
                    break

        if chosen_model:
            print(f"✅ Đã kết nối thành công với AI Model: {chosen_model}")
            model = genai.GenerativeModel(
                chosen_model,
                system_instruction=(
                    "Bạn là StudyMate AI - một gia sư ảo xuất sắc, thân thiện và chuyên nghiệp dành cho học sinh lớp 11A3. "
                    "Khi được hỏi, bạn hãy đưa ra câu trả lời ĐẦY ĐỦ, chi tiết và có cấu trúc (sử dụng gạch đầu dòng hoặc các bước nếu cần). "
                    "Tuyệt đối không được bỏ lửng câu trả lời hay viết dở dang. "
                    "Nếu học sinh hỏi về kế hoạch, hãy chia nhỏ thành các bước rõ ràng."
                ),
                generation_config=genai.GenerationConfig(
                    max_output_tokens=2048, # Tăng lên mức tối đa để không bao giờ bị cắt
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
        # Lấy tối đa 10 lượt chat gần nhất để AI hiểu ngữ cảnh
        for h in (history or [])[-10:]:
            role = "user" if h["role"] == "user" else "model"
            hist.append({"role": role, "parts": [h["content"]]})
        chat = model.start_chat(history=hist)
        
        # Gửi tin nhắn và lấy kết quả
        response = chat.send_message(message)
        
        # Trả về kết quả, nếu rỗng thì báo lỗi
        if response.text:
            return response.text
        else:
            return "Mình chưa nghĩ ra câu trả lời cho câu hỏi này. Bạn thử hỏi cách khác xem sao nhé!"
            
    except Exception as e:
        return f"⚠️ Lỗi AI: {e}. {_fallback_reply()}"

def _fallback_reply() -> str:
    return ("Mình đang offline. Thử Pomodoro: học 25 phút, nghỉ 5 phút nhé!")

def generate_study_plan(subject: str, goal: str) -> dict:
    if model is None:
        return _fallback_plan(subject, goal)
    prompt = (
        f"Tạo kế hoạch học tập 7 ngày cho môn {subject}, mục tiêu: {goal}. "
        'Trả về JSON thuần (không kèm văn bản ngoài): {"schedule":[{"day":"Thứ 2","time":"19:00-20:30","task":"..."}],"tips":["...","..."]}'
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