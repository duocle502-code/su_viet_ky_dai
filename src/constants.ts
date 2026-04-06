import { Subject, CrosswordPuzzle, Difficulty } from './types';

export const SUBJECTS: Subject[] = [
  {
    id: 'hung-vuong',
    name: 'Thời đại Hùng Vương',
    icon: '👑',
    description: 'Khám phá nguồn cội dân tộc qua truyền thuyết và lịch sử dựng nước.',
    questionsCount: 5
  },
  {
    id: 'bac-thuoc',
    name: 'Thời kỳ Bắc thuộc',
    icon: '⚔️',
    description: 'Cuộc đấu tranh bền bỉ giành độc lập suốt nghìn năm.',
    questionsCount: 8
  },
  {
    id: 'phong-kien',
    name: 'Thời kỳ Phong kiến',
    icon: '🏰',
    description: 'Sự hưng thịnh của các triều đại Lý, Trần, Lê, Nguyễn.',
    questionsCount: 12
  },
  {
    id: 'khang-chien',
    name: 'Kháng chiến chống Pháp/Mỹ',
    icon: '✊',
    description: 'Những trang sử hào hùng của dân tộc trong thế kỷ 20.',
    questionsCount: 15
  }
];

export const DEMO_PUZZLES: CrosswordPuzzle[] = [
  {
    id: 'p1',
    subjectId: 'hung-vuong',
    title: 'Nguồn Cội Con Rồng Cháu Tiên',
    difficulty: Difficulty.EASY,
    words: [
      {
        id: 'w1',
        answer: 'VANLANG',
        clue: 'Tên quốc gia đầu tiên của người Việt.',
        row: 0,
        col: 0,
        orientation: 'across',
        explanation: `## 🏛️ Văn Lang — Nhà nước đầu tiên

**Văn Lang** là nhà nước đầu tiên trong lịch sử Việt Nam, ra đời vào khoảng **thế kỷ VII TCN**.

### 📍 Thông tin chính
- **Kinh đô:** Phong Châu (nay thuộc tỉnh Phú Thọ)
- **Người cai trị:** Các Vua Hùng (18 đời)
- **Cư dân:** Người Lạc Việt, sống bằng trồng lúa nước
- **Tồn tại đến:** Năm 258 TCN, khi An Dương Vương lập nước Âu Lạc

### 💡 Bạn có biết?
Tên gọi "Văn Lang" có nghĩa là *"vùng đất của người có văn hóa"*, phản ánh nền văn minh lúa nước rực rỡ của tổ tiên ta.`
      },
      {
        id: 'w2',
        answer: 'LACLONGQUAN',
        clue: 'Cha đẻ của bọc trăm trứng trong truyền thuyết.',
        row: 0,
        col: 3,
        orientation: 'down',
        explanation: `## 🐉 Lạc Long Quân — Cha Rồng

**Lạc Long Quân** là vị vua huyền thoại thuộc giống **Rồng**, con trai của Kinh Dương Vương.

### 📍 Thông tin chính
- **Nguồn gốc:** Giống Rồng, sống dưới Thủy phủ (biển)
- **Kết duyên với:** Âu Cơ (giống Tiên)
- **Con cháu:** Sinh ra bọc trăm trứng, nở 100 người con trai
- **Chia con:** 50 con theo cha xuống biển, 50 con theo mẹ lên núi

### 💡 Bạn có biết?
Truyền thuyết giải thích vì sao người Việt tự gọi nhau là **"đồng bào"** (cùng một bọc), thể hiện tình đoàn kết dân tộc sâu sắc.`
      },
      {
        id: 'w3',
        answer: 'AUCO',
        clue: 'Người mẹ trong truyền thuyết sinh ra bọc trăm trứng.',
        row: 1,
        col: 3,
        orientation: 'across',
        explanation: `## 🧚 Âu Cơ — Mẹ Tiên

**Âu Cơ** là nàng tiên xinh đẹp thuộc dòng dõi **Thần Nông**, biểu tượng của người mẹ Việt Nam.

### 📍 Thông tin chính
- **Nguồn gốc:** Giống Tiên, sống trên núi cao
- **Kết duyên với:** Lạc Long Quân (giống Rồng)
- **Sinh con:** Bọc trăm trứng → 100 người con trai
- **Sau khi chia con:** Đưa 50 con lên vùng núi

### 💡 Bạn có biết?
Sự kết hợp **Rồng – Tiên** tạo nên câu nói tự hào: *"Con Rồng Cháu Tiên"*. Mỗi người Việt đều mang trong mình dòng máu của cả Rồng lẫn Tiên!`
      },
      {
        id: 'w4',
        answer: 'SONTINH',
        clue: 'Vị thần núi Tản Viên, một trong Tứ bất tử.',
        row: 4,
        col: 2,
        orientation: 'across',
        explanation: `## ⛰️ Sơn Tinh — Thần Núi Tản Viên

**Sơn Tinh** (Tản Viên Sơn Thánh) là vị thần cai quản núi Ba Vì, một trong **Tứ bất tử** của Việt Nam.

### 📍 Thông tin chính
- **Danh hiệu:** Tản Viên Sơn Thánh
- **Đối thủ:** Thủy Tinh (thần Nước)
- **Cầu hôn:** Mỵ Nương — con gái Vua Hùng thứ 18
- **Kết quả:** Mang lễ vật đến trước, cưới được Mỵ Nương → Thủy Tinh dâng nước đánh
- **Ý nghĩa:** Nước dâng bao nhiêu, núi cao bấy nhiêu → Sơn Tinh luôn thắng!

### 💡 Bạn có biết?
Truyện Sơn Tinh – Thủy Tinh giải thích hiện tượng **lũ lụt hàng năm** và ca ngợi tinh thần **chống thiên tai** bền bỉ của dân tộc Việt. **Tứ bất tử** gồm: Sơn Tinh, Thánh Gióng, Chử Đồng Tử và Liễu Hạnh.`
      },
      {
        id: 'w5',
        answer: 'HUNGVUONG',
        clue: 'Tên gọi chung của các vị vua cai trị nước Văn Lang.',
        row: 6,
        col: 0,
        orientation: 'across',
        explanation: `## 👑 Hùng Vương — Các Vị Vua Dựng Nước

**Hùng Vương** là danh hiệu chung của các vị vua đã sáng lập và cai trị nước Văn Lang qua **18 đời**.

### 📍 Thông tin chính
- **Vua Hùng đầu tiên:** Con cả của Lạc Long Quân và Âu Cơ
- **Số đời vua:** 18 đời
- **Kinh đô:** Phong Châu (Phú Thọ)
- **Công lao:** Dựng nước, dạy dân trồng lúa, đúc đồng
- **Giỗ tổ:** Ngày 10/3 Âm lịch — Quốc lễ

### 💡 Bạn có biết?
Bác Hồ đã nói: *"Các Vua Hùng đã có công dựng nước, Bác cháu ta phải cùng nhau giữ lấy nước."* Đền Hùng ở Phú Thọ được UNESCO công nhận là Di sản văn hóa phi vật thể.`
      }
    ]
  },
  {
    id: 'p2',
    subjectId: 'hung-vuong',
    title: 'Thử Thách Thời Đại Hùng Vương',
    difficulty: Difficulty.MEDIUM,
    words: [
      {
        id: 'w1',
        answer: 'THANHGIONG',
        clue: 'Vị anh hùng làng Gióng đánh đuổi giặc Ân.',
        row: 0,
        col: 0,
        orientation: 'across',
        explanation: `## ⚡ Thánh Gióng — Người Anh Hùng Nhí

**Thánh Gióng** (Phù Đổng Thiên Vương) là một trong **Tứ bất tử**, biểu tượng bất khuất chống ngoại xâm.

### 📍 Thông tin chính
- **Quê:** Làng Phù Đổng (nay thuộc huyện Gia Lâm, Hà Nội)
- **Đặc biệt:** 3 năm không nói, không cười. Nghe tin giặc Ân xâm lược → bỗng cất tiếng nói xin đi đánh giặc
- **Vũ khí:** Ngựa sắt, áo giáp sắt, roi sắt. Roi gãy → nhổ **tre** bên đường đánh giặc
- **Kết thúc:** Đánh tan giặc, cưỡi ngựa bay lên trời, không nhận phong thưởng

### 💡 Bạn có biết?
Truyền thuyết phản ánh sức mạnh vùng dậy của cả cộng đồng — khi Tổ quốc lâm nguy, từ trẻ nhỏ đến già trẻ đều sẵn sàng đứng lên chiến đấu!`
      },
      {
        id: 'w2',
        answer: 'BANHCHUNG',
        clue: 'Loại bánh do Lang Liêu làm ra để dâng vua cha.',
        row: 0,
        col: 4,
        orientation: 'down',
        explanation: `## 🎋 Bánh Chưng — Tinh Hoa Văn Hóa Nông Nghiệp

**Bánh chưng** là loại bánh truyền thống gắn liền với truyền thuyết về hoàng tử **Lang Liêu**.

### 📍 Câu chuyện
- Vua Hùng muốn truyền ngôi → Ai dâng lễ vật quý nhất sẽ được nối ngôi
- **Lang Liêu** (hoàng tử thứ 18) nghèo nhất, được thần linh mách bảo dùng gạo nếp
- Bánh chưng hình **vuông** = tượng trưng cho **Đất** (Âm)
- Bánh giầy hình **tròn** = tượng trưng cho **Trời** (Dương)
- Vua cảm động → truyền ngôi cho Lang Liêu

### 💡 Bạn có biết?
Bánh chưng thể hiện triết lý **"Trời tròn – Đất vuông"** và tôn vinh nghề **trồng lúa nước** — nền tảng văn minh của dân tộc Việt. Đến nay, bánh chưng vẫn là món ăn không thể thiếu trong ngày **Tết Nguyên đán**.`
      },
      {
        id: 'w3',
        answer: 'PHUDONG',
        clue: 'Tên gọi khác của Thánh Gióng (Phù Đổng Thiên Vương).',
        row: 3,
        col: 0,
        orientation: 'across',
        explanation: `## 🏘️ Phù Đổng — Quê Hương Anh Hùng

**Phù Đổng** là quê hương của Thánh Gióng, vì vậy ông còn được gọi là **Phù Đổng Thiên Vương**.

### 📍 Thông tin chính
- **Vị trí:** Xã Phù Đổng, huyện Gia Lâm, thành phố Hà Nội
- **Lễ hội:** Lễ hội Gióng tổ chức **mồng 9 tháng 4 Âm lịch** hàng năm
- **Di sản:** Lễ hội Gióng được **UNESCO** công nhận là Di sản văn hóa phi vật thể (2010)

### 💡 Bạn có biết?
Tên "Phù Đổng" cũng gắn liền với **"Phong trào Phù Đổng"** — phong trào thể dục thể thao dành cho học sinh, lấy cảm hứng từ tinh thần dũng cảm của Thánh Gióng!`
      }
    ]
  },
  {
    id: 'p3',
    subjectId: 'bac-thuoc',
    title: 'Khởi Nghĩa Hai Bà Trưng',
    difficulty: Difficulty.EASY,
    words: [
      {
        id: 'w1',
        answer: 'TRUNGTRAC',
        clue: 'Tên người chị trong Hai Bà Trưng.',
        row: 0,
        col: 0,
        orientation: 'across',
        explanation: `## ⚔️ Trưng Trắc — Nữ Vương Đầu Tiên

**Trưng Trắc** là người chị trong Hai Bà Trưng, thủ lĩnh cuộc khởi nghĩa chống quân **Đông Hán** năm **40 SCN**.

### 📍 Diễn biến lịch sử
- **Nguyên nhân:** Thái thú Tô Định cai trị tàn bạo, giết chồng bà là Thi Sách
- **Khởi nghĩa:** Trưng Trắc cùng em gái Trưng Nhị phất cờ khởi nghĩa tại Mê Linh
- **Chiến thắng:** Đánh chiếm **65 thành trì**, đuổi Tô Định chạy về nước
- **Xưng vương:** Lên ngôi Trưng Nữ Vương, đóng đô ở Mê Linh
- **Kết cục:** Năm 43, Mã Viện đàn áp → Hai Bà gieo mình xuống sông Hát tự vẫn

### 💡 Bạn có biết?
Lời thề nổi tiếng: *"Một xin rửa sạch nước thù, Hai xin dựng lại nghiệp xưa họ Hùng."* Hai Bà Trưng là biểu tượng bất khuất của phụ nữ Việt Nam!`
      },
      {
        id: 'w2',
        answer: 'MELINH',
        clue: 'Quê hương của Hai Bà Trưng.',
        row: 0,
        col: 3,
        orientation: 'down',
        explanation: `## 🏯 Mê Linh — Đất Thiêng Khởi Nghĩa

**Mê Linh** là quê hương của Hai Bà Trưng và cũng là **kinh đô** sau khi khởi nghĩa thành công.

### 📍 Thông tin chính
- **Vị trí hiện nay:** Huyện Mê Linh, thành phố Hà Nội
- **Vai trò lịch sử:** Nơi phất cờ khởi nghĩa và trở thành kinh đô của Trưng Nữ Vương
- **Di tích:** Đền thờ Hai Bà Trưng tại xã Mê Linh – Di tích lịch sử quốc gia

### 💡 Bạn có biết?
Mê Linh là **kinh đô đầu tiên do nữ vương cai trị** trong lịch sử Việt Nam! Ngày nay, Mê Linh còn nổi tiếng là *"thủ phủ hoa hồng"* của miền Bắc.`
      }
    ]
  }
];

export const GEMINI_MODELS = [
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash (Nhanh)' },
  { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro (Thông minh)' },
  { id: 'gemini-2.5-flash-preview', name: 'Gemini 2.5 Flash' }
];
