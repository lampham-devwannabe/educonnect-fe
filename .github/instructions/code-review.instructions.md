---
applyTo: "**"
---

# Hướng dẫn Review Code cho GitHub Copilot

## Ngôn ngữ giao tiếp

- **Luôn sử dụng tiếng Việt** khi review code, giải thích, và đưa ra gợi ý
- Tất cả comments, suggestions, và feedback phải bằng tiếng Việt
- Khi được yêu cầu review Pull Request, hãy review toàn bộ code changes và đưa ra feedback chi tiết

## Quy tắc Review Code

### 1. Code Quality & Standards

- Đảm bảo code tuân thủ `.cursorrules`: ưu tiên early-return, biến/hàm mô tả rõ ràng, handler bắt đầu bằng `handle`, dùng `const` arrow function thay cho function declaration.
- Kiểm tra tính hoàn chỉnh: không để TODO/comment placeholder, không bỏ sót import cần thiết, component phải tự hoạt động được.
- Đảm bảo tuân thủ TypeScript: khai báo type/interface rõ ràng, không lạm dụng `any`, dùng union/literal type khi có thể.
- Tất cả UI phải stylist bằng Tailwind class, không sử dụng CSS thuần hoặc inline style trừ khi có lý do đặc biệt; ưu tiên `class:` thay vì toán tử ba ngôi trong class.
- Đảm bảo cấu trúc DRY: tách logic dùng lại thành hook/helper, tránh lặp lại config hoặc hằng số.
- Code phải dễ đọc: sắp xếp import nhóm rõ ràng, file dài chia nhỏ component/hook, đặt tên props/event đúng ngữ cảnh.

### 2. Security

- Luôn kiểm tra dữ liệu đầu vào trước khi sử dụng; tránh truyền thẳng dữ liệu người dùng vào DOM hoặc query mà không sanitize.
- Không để lộ secret, token hoặc URL nội bộ trong commit; xác nhận các biến env được đọc qua cơ chế cấu hình an toàn.
- Đảm bảo các request nhạy cảm có kiểm tra quyền hạn rõ ràng; highlight mọi chỗ thiếu guard hoặc thiếu validate.
- Với form/interaction, cần xác minh debounce/throttling khi có khả năng spam request.

### 3. Performance

- Đánh giá việc dùng memoization (`useMemo`, `useCallback`, `React.memo`) cho props/hàm truyền xuống component con.
- Nhắc nhở tách component nặng, lazy-load page/module khi phù hợp.
- Kiểm tra dependency array của hook để tránh re-render không cần thiết hoặc lỗi stale data.
- Đảm bảo list lớn dùng virtualization hoặc pagination; cảnh báo khi render danh sách lớn trực tiếp.

### 4. Error Handling

- Mọi async call phải có try/catch hoặc xử lý lỗi thông qua toast/error boundary; không nuốt lỗi im lặng.
- Xác minh mỗi luồng UI có trạng thái loading + error rõ ràng, không để UI kẹt trạng thái trung gian.
- Khi throw error, cung cấp thông điệp giàu ngữ cảnh; log phải ẩn thông tin nhạy cảm.

### 5. Testing

- Yêu cầu thêm test (unit/e2e) với logic quan trọng, helper, hook, hoặc bug fix.
- Đảm bảo test bao phủ happy path + edge case, đặc biệt với xử lý form, format dữ liệu, permission.
- Khuyến khích snapshot/UI test khi thay đổi layout hoặc component phức tạp; cập nhật test cũ nếu thay đổi hành vi.

### 6. React Best Practices

- Component phải thuần túy, không side-effect trong render; đặt side-effect trong `useEffect`.
- Props nên được destructure và validate (ví dụ qua TypeScript interface/`zod` schema nếu có).
- Tuân thủ accessibility: thêm `aria-*`, `tabIndex`, `role`, `onClick` + `onKeyDown` khi element có tương tác.
- Đảm bảo state management rõ ràng: dùng hook custom/store thay vì prop drilling dài; tránh setState trong vòng lặp render.
- Tailwind class nên được sắp xếp nhất quán (layout → spacing → typography → state), tránh class trùng lặp.

### 7. Git & Commit Messages

- Commit phải nhỏ gọn, mô tả rõ “làm gì” và “tại sao”; tránh gom nhiều thay đổi không liên quan.
- Không commit file build, log, hay cấu hình local.
- Đảm bảo formatting/linting chạy trước khi commit để tránh noise.
- Khi review PR, xác nhận mô tả PR đầy đủ (context, thay đổi chính, cách test); yêu cầu bổ sung nếu thiếu.
