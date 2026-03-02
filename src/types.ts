export interface CrosswordRow {
  id: number;
  question: string;
  answer: string;
  hint: string;
  displayOffset: number; // Used to align the keyword column
}

export const CROSSWORD_DATA: CrosswordRow[] = [
  {
    id: 1,
    question: "Sức ép của không khí lên bề mặt Trái Đất được gọi là gì?",
    answer: "KHIAP",
    hint: "5 chữ cái",
    displayOffset: 0,
  },
  {
    id: 2,
    question: "Loại khí nào chiếm tỉ lệ lớn nhất trong không khí?",
    answer: "NITO",
    hint: "4 chữ cái",
    displayOffset: 0,
  },
  {
    id: 3,
    question: "Sự biểu hiện của các hiện tượng khí tượng ở một địa phương trong một thời gian ngắn gọi là gì?",
    answer: "THOITIET",
    hint: "8 chữ cái",
    displayOffset: 0,
  },
  {
    id: 4,
    question: "Tên gọi của lớp có tác dụng ngăn cản các tia bức xạ có hại cho sinh vật và con người.",
    answer: "ODON",
    hint: "4 chữ cái",
    displayOffset: 0,
  },
  {
    id: 5,
    question: "Các hiện tượng: mây, mưa, sấm chớp sinh ra ở tầng nào?",
    answer: "DOILUU",
    hint: "6 chữ cái",
    displayOffset: 0,
  },
  {
    id: 6,
    question: "Khí quyển còn được gọi với tên khác là gì?",
    answer: "LOPVOKHI",
    hint: "8 chữ cái",
    displayOffset: 0,
  },
  {
    id: 7,
    question: "Không khí luôn luôn chuyển động từ nơi có khí áp… …….về nơi khí áp thấp.",
    answer: "CAO",
    hint: "3 chữ cái",
    displayOffset: 0,
  },
];

export const KEYWORD = "KHIQUYEN";
