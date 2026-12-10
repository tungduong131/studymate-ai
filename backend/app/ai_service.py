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
       
        for preferred in [
            'models/gemini-1.5-flash', 
            'models/gemini-1.5-flash-latest', 
            'models/gemini-1.5-flash-001',
            'models/gemini-1.5-pro',
            'models/gemini-pro-vision',
            'models/gemini-pro'
        ]:
            if preferred in available_models:
                chosen_model = preferred
                break
        
        
        if not chosen_model and available_models:
            chosen_model = available_models[0]

        if chosen_model:
            print(f"✅ Đã kết nối thành công với AI Model: {chosen_model}")
            model = genai.GenerativeModel(
                chosen_model,
                system_instruction=(
                    "Bạn là StudyMate AI - gia sư ảo xuất sắc cho học sinh lớp 11A3. "
                    "Khi nhận được ảnh bài tập hoặc câu hỏi, hãy giải chi tiết từng bước một. "
                    "QUAN TRỌNG: Hãy luôn sử dụng định dạng LaTeX để hiển thị các công thức toán học. "
                    "Ví dụ: phân số dùng \\frac{a}{b}, căn bậc 2 dùng \\sqrt{x}, số mũ dùng x^2. "
                    "Đặt công thức trong cặp dấu $$ ... $$ nếu là khối riêng, hoặc $ ... $ nếu nằm trong dòng. "
                    "TUYỆT ĐỐI KHÔNG được bỏ dở dang bài giải."
                ),
                generation_config=genai.GenerationConfig(
                    max_output_tokens=4096,
                    temperature=0.4,
                )
            )
        else:
            print("❌ Không tìm thấy model nào khả dụng cho API Key này.")
    except Exception as e:
        print(f"❌ Lỗi khi khởi tạo AI: {e}")

def chat_with_ai(message: str, history: list = None, image_base64: str = None) -> str:
    if model is None:
        return "⚠️ Hệ thống chưa kết nối được với AI. Vui lòng kiểm tra lại API Key."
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
            response = chat.send_message([message, image], request_options={"timeout": 120})
        else:
            response = chat.send_message(message, request_options={"timeout": 120})
            
        if not response.text:
            return "Bài giải quá dài hoặc AI bị ngắt kết nối. Bạn hãy thử chụp lại ảnh rõ hơn hoặc chia nhỏ đề bài nhé!"
            
        return response.text
            
    except Exception as e:
        error_str = str(e)
        if "429" in error_str:
            return "⚠️ Hệ thống AI đang quá tải (Bạn đã hỏi quá nhanh). Vui lòng đợi khoảng 10-15 giây rồi thử lại nhé!"
        elif "404" in error_str:
            return "⚠️ Model AI đang gặp sự cố kết nối. Vui lòng thử lại sau ít phút!"
        elif "quota" in error_str.lower():
            return "⚠️ Bạn đã sử dụng hết hạn mức hỏi AI miễn phí của ngày hôm nay. Vui lòng quay lại vào ngày mai nhé!"
        
        return f"⚠️ Lỗi AI: {e}. Bạn hãy thử gửi lại ảnh hoặc chia nhỏ câu hỏi nhé!"

# Các hàm cũ giữ nguyên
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

def generate_flashcards(text: str) -> list:
    if model is None:
        return [{"front": "Lỗi", "back": "AI đang offline"}]
    prompt = (
        f"Từ đoạn văn sau, hãy tạo ra tối đa 10 câu hỏi trắc nghiệm ngắn hoặc thẻ ghi nhớ (Flashcard) dạng Câu hỏi - Trả lời. "
        f"Trả về JSON thuần dạng: [{{\"front\": \"Câu hỏi\", \"back\": \"Câu trả lời\"}}]\\n\\nĐoạn văn: {text}"
    )
    try:
        response = model.generate_content(prompt)
        text_res = response.text.strip().strip("`").replace("json", "", 1).strip()
        return json.loads(text_res)
    except Exception:
        return [{"front": "Không thể tạo Flashcard", "back": "Vui lòng thử lại với đoạn văn ngắn hơn."}]

def summarize_text(text: str) -> str:
    if model is None:
        return "AI đang offline."
    prompt = f"Hãy tóm tắt đoạn văn bản sau đây thành các ý chính ngắn gọn, súc tích (dưới dạng gạch đầu dòng):\\n\\n{text}"
    try:
        return model.generate_content(prompt).text
    except:
        return "Không thể tóm tắt. Vui lòng thử lại."