/* Chặn các file chỉ dùng khi làm trang (công cụ, bản sao lưu, ghi chú, cấu hình) để người ngoài không mở được.
   Lý do: Cloudflare Pages tải lên MỌI file trong repo và không đọc .assetsignore (file đó chỉ có tác dụng với Workers).
   Middleware này chỉ được gọi ở các đường dẫn liệt kê trong _routes.json, nên ảnh, nhạc, trang chính không bị chậm đi.
   Thêm thư mục/file cần giấu: sửa BLOCK bên dưới VÀ thêm đường dẫn đó vào "include" của _routes.json. */
const BLOCK = /^\/(?:\.claude|\.impeccable|\.github|\.wrangler|backup|tools|_opt|node_modules)(?:\/|$)|^\/(?:README|DESIGN|PRODUCT)\.md$|^\/(?:wrangler\.jsonc|\.assetsignore|\.gitignore|\.gitattributes)$/i;

export async function onRequest(ctx) {
  const path = decodeURIComponent(new URL(ctx.request.url).pathname);
  if (BLOCK.test(path)) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  return ctx.next();
}
