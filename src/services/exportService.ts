import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel } from "docx";
import { saveAs } from "file-saver";

// Helper to clean up redundant labels and LaTeX artifacts
const cleanText = (text: string) => {
  if (!text) return "";
  // Remove leading labels like A. B. C. D. or a) b) c) d)
  let cleaned = text.replace(/^[A-D][\.\)]\s*/i, "");
  cleaned = cleaned.replace(/^[a-d][\.\)]\s*/i, "");
  // Remove "Tex translation failed" if it somehow appears
  cleaned = cleaned.replace(/\(Tex translation failed\)/gi, "");
  return cleaned.trim();
};

export async function exportToWord(quizData: any) {
  const sections = [];

  // Title
  sections.push(
    new Paragraph({
      text: quizData.title.toUpperCase(),
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // Part I: Multiple Choice
  sections.push(
    new Paragraph({
      children: [
        new TextRun({ text: "PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.", bold: true }),
        new TextRun({ text: " Thí sinh trả lời từ câu 1 đến câu 12. Mỗi câu hỏi chỉ chọn một phương án." }),
      ],
      spacing: { before: 200, after: 200 },
    })
  );

  quizData.multipleChoice.forEach((q: any, index: number) => {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
          new TextRun({ text: cleanText(q.question) }),
        ],
        spacing: { before: 100 },
      })
    );

    const options = ["A", "B", "C", "D"];
    q.options.forEach((opt: string, i: number) => {
      sections.push(
        new Paragraph({
          text: `${options[i]}. ${cleanText(opt)}`,
          indent: { left: 720 },
        })
      );
    });
  });

  // Part II: True/False
  sections.push(
    new Paragraph({
      children: [
        new TextRun({ text: "PHẦN II. Câu trắc nghiệm đúng sai.", bold: true }),
        new TextRun({ text: " Thí sinh trả lời từ câu 1 đến câu 4. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai." }),
      ],
      spacing: { before: 400, after: 200 },
    })
  );

  quizData.trueFalse.forEach((q: any, index: number) => {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
          new TextRun({ text: cleanText(q.question) }),
        ],
        spacing: { before: 100 },
      })
    );

    const subLabels = ["a", "b", "c", "d"];
    q.statements.forEach((s: any, i: number) => {
      sections.push(
        new Paragraph({
          text: `${subLabels[i]}) ${cleanText(s.text)}`,
          indent: { left: 720 },
        })
      );
    });
  });

  // Part III: Short Answer
  sections.push(
    new Paragraph({
      children: [
        new TextRun({ text: "PHẦN III. Câu trắc nghiệm trả lời ngắn.", bold: true }),
        new TextRun({ text: " Thí sinh trả lời từ câu 1 đến câu 6." }),
      ],
      spacing: { before: 400, after: 200 },
    })
  );

  quizData.shortAnswer.forEach((q: any, index: number) => {
    sections.push(
      new Paragraph({
        children: [
          new TextRun({ text: `Câu ${index + 1}: `, bold: true }),
          new TextRun({ text: cleanText(q.question) }),
        ],
        spacing: { before: 100 },
      })
    );
  });

  // Answer Key
  sections.push(
    new Paragraph({
      text: "ĐÁP ÁN VÀ LỜI GIẢI CHI TIẾT",
      heading: HeadingLevel.HEADING_2,
      alignment: AlignmentType.CENTER,
      spacing: { before: 800, after: 400 },
      pageBreakBefore: true,
    })
  );

  // MC Answers
  sections.push(new Paragraph({ children: [new TextRun({ text: "PHẦN I", bold: true })], spacing: { before: 200 } }));
  quizData.multipleChoice.forEach((q: any, index: number) => {
    sections.push(new Paragraph({ text: `Câu ${index + 1}: ${q.answer}. ${cleanText(q.explanation)}`, indent: { left: 360 } }));
  });

  // TF Answers
  sections.push(new Paragraph({ children: [new TextRun({ text: "PHẦN II", bold: true })], spacing: { before: 200 } }));
  quizData.trueFalse.forEach((q: any, index: number) => {
    const ans = q.statements.map((s: any, i: number) => `${["a", "b", "c", "d"][i]}: ${s.isTrue ? "Đ" : "S"}`).join(", ");
    sections.push(new Paragraph({ text: `Câu ${index + 1}: ${ans}`, indent: { left: 360 } }));
    sections.push(new Paragraph({ text: `Lời giải: ${cleanText(q.explanation)}`, indent: { left: 360 } }));
  });

  // SA Answers
  sections.push(new Paragraph({ children: [new TextRun({ text: "PHẦN III", bold: true })], spacing: { before: 200 } }));
  quizData.shortAnswer.forEach((q: any, index: number) => {
    sections.push(new Paragraph({ text: `Câu ${index + 1}: ${q.answer}. ${cleanText(q.explanation)}`, indent: { left: 360 } }));
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sections,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${quizData.title || "De_Toan_THPT"}.docx`);
}
