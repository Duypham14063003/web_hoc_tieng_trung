# Kịch Bản Demo Mingtian Laoshi

## 1. Hôm đó demo/task là gì?

Đây là bản demo website Mingtian Laoshi - nền tảng hỗ trợ trung tâm dạy tiếng Trung và luyện thi HSK.

Đối tượng sử dụng gồm:

- Học viên học video, flashcard, bài tập HSK và luyện nói.
- Quản trị viên quản lý học viên, khóa học, lesson, video, flashcard, bài tập và kết quả.

Trong phiên bản vừa chỉnh sửa, chức năng tạo flashcard đã được tách đúng flow: Admin chỉ tạo bộ flashcard ở form ngoài, sau đó vào `Xem thẻ` để thêm nhiều flashcard chi tiết.

## 2. Trong bản demo 3 ngày, khách sẽ nhìn thấy gì đầu tiên?

Khách sẽ thấy landing page Mingtian Laoshi với thông điệp học tiếng Trung dễ hơn, hiệu quả hơn.

Sau khi đăng nhập bằng tài khoản học viên demo, khách được đưa vào dashboard học viên gồm:

- Hero `Tiếp tục học`.
- Khóa học đang học.
- Tiến độ học tập.
- Chuỗi ngày học và XP.
- Flashcard đã học.
- Luyện nói AI.
- Công cụ xem video, flashcard, bài tập HSK.
- Thử thách hôm nay.
- Hoạt động gần đây.
- Thành tích và chuỗi học trong tuần.

Từ dashboard, khách có thể bấm trực tiếp vào khóa học, bài học, video, flashcard hoặc bài tập để xem flow thật.

## 3. Điểm nào trên demo là phần quan trọng nhất cần show cho khách?

Phần quan trọng nhất là flow học thật từ khóa học đến video bài học:

```text
Khóa học
→ Chi tiết khóa học
→ Chọn bài học
→ Mở video bài học
→ Xem playlist
→ Đánh dấu hoàn thành
→ Cập nhật tiến độ khóa học
```

Phần thứ hai cần show là flow flashcard:

```text
Admin tạo bộ flashcard
→ Xem thẻ
→ Thêm nhiều flashcard
→ User học và lật thẻ
→ Đánh dấu đã nhớ
→ Làm quiz trắc nghiệm
→ Cập nhật tiến độ
```

Phần thứ ba là flow bài tập HSK:

```text
Admin tạo bài tập
→ Xem câu hỏi
→ Thêm câu hỏi và 4 đáp án
→ Công bố bài tập
→ User làm bài
→ Tự động chấm điểm
→ Xem câu đúng/sai và giải thích
```

## 4. Vì sao phần đó quan trọng với ngành này?

Trung tâm tiếng Trung không chỉ cần một website đẹp mà cần chứng minh được học viên có thể học liên tục trên một lộ trình rõ ràng.

- Khóa học giúp học viên biết mình đang học gì và học đến đâu.
- Video giúp bài giảng dễ tiếp cận hơn tài liệu tĩnh.
- Flashcard giúp ghi nhớ từ vựng theo từng bước.
- Bài tập HSK giúp học viên kiểm tra kết quả cụ thể.
- Luyện nói giúp tạo cảm giác nền tảng có tính tương tác và thực tế.
- Tiến độ, XP, streak và thành tích tạo động lực quay lại học mỗi ngày.

Vì vậy khách xem demo có thể hiểu ngay sản phẩm không phải một trang giới thiệu trung tâm, mà là một không gian học tập có flow hoàn chỉnh.

## 5. Nếu demo làm không tốt thì khách/người xem sẽ bị kẹt ở đâu?

Các điểm dễ gây mất niềm tin nhất là:

- Bấm khóa học nhưng không mở được lesson hoặc video.
- Lesson chỉ hiển thị dạng tĩnh, không có video để học.
- Admin tạo bộ flashcard nhưng không biết thêm các card bên trong ở đâu.
- Form tạo flashcard bắt nhập cả thông tin bộ thẻ và card trong cùng một bước.
- Bài tập được tạo nhưng không có câu hỏi và đáp án để làm.
- User thấy nội dung bản nháp chưa được công bố.
- Tiến độ học không cập nhật sau khi hoàn thành video hoặc flashcard.
- Không biết nút đăng xuất hoặc không biết quay lại danh sách.

Trong bản hiện tại, các flow trên đã được tách rõ theo vai trò và theo từng bước thao tác.

## 6. Ban đầu task nghe đơn giản ở điểm nào?

Ban đầu task có vẻ chỉ là:

- Dựng landing page.
- Tạo dashboard học viên.
- Tạo vài card khóa học.
- Tạo form flashcard.
- Tạo trang bài tập.
- Thêm một số nút demo.

Nhưng để khách có thể bấm và hiểu sản phẩm, mỗi màn hình phải nối được với dữ liệu và màn hình kế tiếp.

## 7. Khi làm demo mới phát hiện cần xử lý kỹ điểm nào?

Các điểm tưởng đơn giản nhưng cần xử lý kỹ:

- Bộ flashcard và flashcard là hai cấp dữ liệu khác nhau.
- Khóa học, lesson và video cũng là ba cấp dữ liệu khác nhau.
- Bài tập, câu hỏi và lựa chọn đáp án phải liên kết đúng.
- Nội dung bản nháp không được hiển thị cho học viên.
- Khi xóa lesson phải xử lý video liên quan để không tạo dữ liệu mồ côi.
- Khi hoàn thành video phải cập nhật progress của khóa học.
- Khi học flashcard phải cập nhật `learnedCount` và tiến độ bộ thẻ.
- Khi reload bài tập phải khôi phục đáp án tạm.
- Khi hết giờ bài tập phải tự động nộp.
- Các nút chưa có backend thật phải phản hồi bằng dialog, không để nút chết.

## 8. Dev đã làm gì để ra bản demo đó?

### Bước 1: Xác định ngành, nhóm khách hàng và mục tiêu website

- Ngành: trung tâm dạy tiếng Trung.
- Người dùng: học viên và admin trung tâm.
- Mục tiêu: học, luyện tập, theo dõi tiến độ và quản lý nội dung.

### Bước 2: Lên sitemap và các trang chính

- Landing page.
- Login và register.
- Student dashboard.
- Course và lesson.
- Video learning.
- Flashcard.
- HSK exercise và result.
- Speaking practice.
- Achievement.
- Notification.
- Profile.
- Admin dashboard và các màn CRUD.

### Bước 3: Dựng bố cục học viên và quản trị

- Student dùng top bar và floating bottom dock.
- Desktop vẫn dùng dock nổi phía dưới.
- Mobile dùng bottom navigation.
- Admin giữ layout sidebar riêng để phân biệt rõ hai đối tượng.

### Bước 4: Dựng dữ liệu IndexedDB

- Users.
- Courses.
- Lessons.
- Videos.
- Flashcard sets.
- Flashcards.
- Exercises.
- Questions.
- Choices.
- Attempts.
- Speaking attempts.
- Activities.

### Bước 5: Nối các flow thao tác

- Admin tạo bộ flashcard trước.
- Admin vào `Xem thẻ` để thêm nhiều card.
- Admin tạo khóa học trước.
- Admin vào chi tiết khóa học để thêm lesson.
- Admin tạo video và gắn video vào lesson.
- Admin tạo bài tập trước.
- Admin vào `Xem câu hỏi` để thêm question và choice.
- User chỉ nhìn thấy nội dung đã công bố.

### Bước 6: Hoàn thiện giao diện và trạng thái

- Background watercolor.
- Glassmorphism nhẹ.
- Card bo góc lớn.
- Progress và gamification.
- Loading state.
- Empty state.
- Toast.
- Dialog xác nhận hoặc đang phát triển.
- Fallback ảnh khi URL ảnh lỗi.

### Bước 7: Test và sửa các flow dễ bị kẹt

- Bấm lesson phải mở video.
- Lesson đã hoàn thành vẫn xem lại được.
- Flashcard quiz phải có đáp án và tổng kết.
- Bài tập hết giờ tự nộp.
- Tên profile cập nhật ngay trên top bar.
- Đăng xuất hoạt động ở top bar và profile.

## 9. Sau khi show demo, khách/sếp được lợi gì?

- Không phải tưởng tượng sản phẩm trong đầu.
- Nhìn thấy ngay trải nghiệm học viên.
- Hiểu rõ khác nhau giữa bộ flashcard và từng flashcard.
- Hiểu rõ quan hệ khóa học - lesson - video.
- Có thể góp ý trực tiếp trên flow thật.
- Biết nội dung nào cần nhấn mạnh khi triển khai thật.
- Có thể phát hiện sớm những điểm gây kẹt cho học viên.
- Có cơ sở để chốt giao diện trước khi làm backend thật.

## 10. Quy trình 3-2-1 của 19T xuất hiện trong task này như thế nào?

### 3 ngày

Có bản demo Mingtian Laoshi để khách xem được:

- Giao diện tổng thể.
- Dashboard học viên.
- Khóa học và video.
- Flashcard.
- Bài tập HSK.
- Admin quản lý nội dung.

### 2 tuần

Hoàn thiện:

- Nội dung thật.
- Nhiều lesson và video hơn.
- Nhiều bộ flashcard hơn.
- Bộ đề HSK hoàn chỉnh.
- UX và responsive.
- Quy trình quản lý nội dung chi tiết.

### 1 tháng

Đưa vào vận hành thật:

- Backend và tài khoản thật.
- Upload video thật.
- Đồng bộ cloud.
- AI speaking thật.
- Analytics học tập.
- Theo dõi và tối ưu hành vi học viên.

## 11. Có chi tiết nào đời thường, vui hoặc dễ ví von không?

- Admin tạo bộ flashcard giống như tạo một cuốn sổ từ vựng; sau đó phải mở sổ ra để thêm từng từ, chứ không thể coi cả bộ là một từ duy nhất.
- Khóa học giống như một chiếc tủ sách: khóa học là tủ, lesson là từng quyển, video là nội dung bên trong quyển đó.
- Bấm vào lesson mà không mở video thì giống như mở mục lục sách nhưng không có trang để đọc.
- Bài tập có form nhưng không có câu hỏi thì giống như phát đề thi nhưng bên trong chỉ có tiêu đề.
- Website học tiếng Trung mà bắt học viên tự tìm video như tìm kho báu thì học viên sẽ bỏ cuộc trước khi học được từ mới.
- Flashcard chỉ có một từ thì giống như mua cả quyển từ điển nhưng bên trong chỉ có chữ “你好”.

## 12. Nếu phải nói một câu mở đầu cho video, anh sẽ nói gì?

Đây là bản demo Mingtian Laoshi - nền tảng học tiếng Trung tụi em dựng để khách có thể nhìn thấy kết quả ngay, từ lúc tạo khóa học, thêm lesson, gắn video, tạo flashcard cho đến khi học viên thực sự mở bài học, làm quiz và xem tiến độ của mình.

Hoặc nếu muốn nhấn mạnh phần vừa sửa:

Trước đây admin tạo một bộ flashcard nhưng dễ bị hiểu nhầm là chỉ tạo được một từ; trong bản này tụi em đã tách rõ: tạo bộ thẻ ở ngoài, sau đó vào trong để thêm bao nhiêu flashcard tùy ý, giống đúng cách một trung tâm cần quản lý nội dung học tập.
