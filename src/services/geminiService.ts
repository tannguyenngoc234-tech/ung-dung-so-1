export async function generateQuiz(topic: string, grade: string, count: { mc: number, tf: number, sa: number }) {
  const prompt = `Bạn là một chuyên gia Toán học cấp THPT chương trình GD 2018 Việt Nam. 
  Hãy tạo một bộ đề trắc nghiệm về chủ đề "${topic}" cho học sinh lớp ${grade}.
  Bộ đề phải tuân thủ cấu trúc đề minh họa mới nhất của Bộ Giáo dục và Đào tạo:
  1. Phần I: ${count.mc} câu trắc nghiệm 4 lựa chọn (A, B, C, D).
  2. Phần II: ${count.tf} câu trắc nghiệm đúng/sai (mỗi câu có 4 ý a, b, c, d).
  3. Phần III: ${count.sa} câu trả lời ngắn.
  
  Lưu ý quan trọng:
  - Sử dụng LaTeX cho các công thức toán học (ví dụ: $x^2$, $\\frac{a}{b}$, $\\sqrt{x}$).
  - KHÔNG bao gồm các nhãn A., B., C., D. hoặc a), b), c), d) bên trong nội dung các lựa chọn (options) hoặc các ý (statements). Chỉ cung cấp nội dung thuần túy.
  - KHÔNG bao gồm các cụm từ như "(Tex translation failed)" hoặc bất kỳ thông báo lỗi nào.
  - Nội dung phải bám sát chương trình GDPT 2018.
  - Các câu hỏi phải có độ phân hóa từ nhận biết đến vận dụng cao.
  - Trả về kết quả dưới dạng JSON theo schema đã định nghĩa.`;

  const response = await fetch("/api/gemini", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to generate quiz");
  }

  const data = await response.json();
  return JSON.parse(data.text || "{}");
}
