/** Dữ liệu có cấu trúc cho Google. Đổi dấu < để chữ trong dữ liệu không đóng thẻ script sớm. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
