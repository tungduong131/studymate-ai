import json
import base64
import io
from PIL import Image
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
            print(f"✅ AI Model đang dùng: {chosen_model}")
            model = genai.GenerativeModel(
                chosen_model,
                system_instruction=(
                    "Bạn là StudyMate AI - gia sư ảo xuất sắc cho học sinh lớp 11A3. "
                    "Khi nhận được ảnh bài tập, hãy giải chi tiết từng bước một (step-by-step). "
                    "Trình bày rõ ràng lời giải, công thức và đáp án cuối cùng. "
                    "TUYỆT ĐỐI KHÔNG được bỏ dở dang bài giải."
                ),
                generation_config=genai.GenerationConfig(
                    max_output_tokens=4096, # Tăng tối đa lên 4096 để giải bài thoải mái
                    temperature=0.4, # Giảm sáng tạo để AI tập trung vào logic
                )
            )
    except Exception as e:
        print(f"❌ Lỗi khi khởi tạo AI: {e}")

def chat_with_ai(message: str, history: list = None, image_base64: str = None) -> str:
    if model is None:
        return _fallback_reply()
    try:
        hist = []
        for h in (history or [])[-4:]:
            role = "user" if h["role"] == "user" else "model"
            hist.append({"role": role, "parts": [h["content"]]})
        
        chat = model.start_chat(history=hist)
        
        if image_base64:
            if "," in image_base64:
                image_base64 = image_base64.split(",")[1]
            image_data = base64.b64decode(image_base64)
            image = Image.open(io.BytesIO(image_data))
            # Thêm timeout=120 để AI có thời gian giải bài dài
            response = chat.send_message([message, image], request_options={"timeout": 120})
        else:
            response = chat.send_message(message, request_options={"timeout": 120})
            
        # Kiểm tra nếu AI trả lời rỗng hoặc lỗi
        if not response.text:
            return "Bài giải quá dài hoặc AI bị ngắt kết nối. Bạn hãy thử chụp lại ảnh rõ hơn hoặc chia nhỏ đề bài nhé!"
            
        return response.text
            
    except Exception as e:
        return f"⚠️ Lỗi AI: {e}. Bạn hãy thử gửi lại ảnh hoặc chia nhỏ câu hỏi nhé!"

def _fallback_reply() -> str:
    return ("Mình đang offline. Bạn thử hỏi lại sau nhé!")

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