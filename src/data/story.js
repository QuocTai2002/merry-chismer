// ✏️ CHỈ CẦN SỬA FILE NÀY: tên, dòng chữ thiệp mở đầu, 14 ảnh kỷ niệm và tấm thiệp cuối.
const ph = (n) => `/photos/${String(n).padStart(2, "0")}.webp`;

export const story = {
  herName: "Kim Ngân",
  herFullName: "Nguyễn Thị Kim Ngân",
  senderRole: "Anh",
  signatureName: "Tài Nguyễn",
  music: "/music/bgm.mp3",

  // Màn 1: Thiệp Canva mở đầu — căn tỷ lệ chữ cqw nằm gọn tuyệt đối trong lòng cành thông
  prologue: [
    "Giáng sinh lại về rồi, ngoài kia gió se lạnh và đèn phố đã sáng rực…",
    "Anh gói chút hơi ấm dịu dàng nhất của mùa đông gửi riêng đến em.",
    "Chẳng cần điều ước xa xôi, vì bình yên ấm áp nhất của anh luôn là em.",
    "Giáng sinh an lành nhé — cùng anh ngắm lại những mảnh ký ức của tụi mình.",
  ],

  // Màn 2: 14 khối ảnh 3D xoay tròn (không còn nhắc cột mốc ngày cũ)
  memories: [
    { title: "Tấm Polaroid kỷ niệm", photo: ph(11), caption: "Anh chu mỏ, em cười hiền — khoảnh khắc giản dị mà anh luôn thương." },
    { title: "Chiều dưới giàn hoa giấy", photo: ph(10), caption: "Em tạo dáng bên hoa, còn anh chỉ mải ngắm nụ cười của em." },
    { title: "Con dốc đầy nắng", photo: ph(9), caption: "Váy hồng, nắng vàng, tay trong tay đi khắp mọi cung đường." },
    { title: "Cô bé mũ bucket", photo: ph(6), caption: "Lúc nào em cũng đáng yêu hết phần thiên hạ như thế này." },
    { title: "Buổi chiều bình yên", photo: ph(5), caption: "Chỉ cần có em và bé mèo trắng nhỏ là đủ ấm cả căn phòng." },
    { title: "Giữa vườn dâu đỏ", photo: ph(13), caption: "Chiếc áo len đỏ giữa vườn dâu — ngọt ngào y như em vậy." },
    { title: "Dưới hàng thông Đà Lạt", photo: ph(3), caption: "Giữa trời se lạnh, nắm chặt tay em là thấy ấm cả mùa đông." },
    { title: "Khoảnh khắc tinh nghịch", photo: ph(2), caption: "Chiếc hôn gió dưới tán thông xanh làm tim anh tan chảy." },
    { title: "Bên mặt hồ xanh", photo: ph(4), caption: "Mây trắng, hồ êm và cô gái quàng khăn trắng xinh nhất lòng anh." },
    { title: "Giữa trời mây Đà Lạt", photo: ph(1), caption: "Đứng cạnh nhau thôi cũng thấy mọi bộn bề tan biến." },
    { title: "Tuổi mới ngọt ngào", photo: ph(12), caption: "Chiếc bánh kem nhỏ và điều ước anh luôn dành trọn cho em." },
    { title: "Ngày chung đôi dự tiệc", photo: ph(8), caption: "Đứng dưới lễ đường người ta mà anh thầm mơ về ngày của tụi mình." },
    { title: "Màn hình khóa quen thuộc", photo: ph(7), caption: "Mỗi lần mở điện thoại lên đều là gương mặt anh thương nhất." },
    { title: "Mỗi tối bình yên bên nhau", photo: ph(14), caption: "Khép lại một ngày dài, chỉ cần có em cạnh bên là đủ." },
  ],

  // Màn 3: Lời chúc chân thành chạy từ trên xuống vừa khít trong khung vàng của tấm thiệp cây thông lớn
  letter: [
    "Món quà Giáng sinh đẹp nhất của anh chính là sự dịu dàng nơi em.",
    "Cảm ơn em đã đến, đã ở lại và sưởi ấm mọi mùa đông của anh.",
    "Dưới ánh thông đêm nay, anh ước tụi mình mãi nắm tay bình yên như thế.",
    "Chúc em yêu mùa Giáng sinh an lành và mãi rạng rỡ bên anh.",
  ],
};
