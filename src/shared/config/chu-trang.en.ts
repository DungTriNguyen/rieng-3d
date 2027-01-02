import type { ChuTrang } from "./chu-trang";

/** Bản tiếng Anh của chu-trang.ts. */
export const chuTrangEn: ChuTrang = {
  trangChu: {
    moTa: "Custom 3D printing for one person at a time: standing names, keychains, letters, little houses. Type a name, pick a colour, approve the drawing first.",
    dayNha: "The whole row looks alike.",
    canNayTruoc: "This one belongs to ",
    ban: "you",
    nhaCua: "Home of ",
    anhDay: "Rows of small grey 3D printed houses on a light background, a single one in {mau}",
    anhTay: "A hand holding a small 3D printed house in {mau}",
    anhMot: "A small house in {mau} standing in front of grey ones",
    anhGan: "Close-up of a 3D printed house in {mau}, print layers visible on the wall and roof",
    ta: "Custom 3D printing, one item at a time. Type a name and pick a colour in the bar below. That is how your item will arrive.",
    keDe: "The whole shelf in your colour",
    keTa: "Change the colour in the bar below and every item follows.",
    xemCa: (n) => `See all ${n} items`,
    nhomDe: "One name each",
    nhomTa: "Keychains for a team, a café or a group of friends. Paste the list and see every single one.",
    chuDe: "Your name as a solid object",
    chuTa:
      "Letters and base are one piece, with accents joined to the letters so they do not snap. We draw each name by hand and you check it before we print.",
    chuNut: "Make this name",
    mauDe: (n) => (n > 1 ? `Pick one of ${n} plastic colours` : "One plastic colour in stock"),
    mauTa:
      "Each item is printed in one colour. Tap one to see the whole site in it. The plastic can look slightly different from your screen.",
    mauNut: "See the plastics",
    mauAnh: "Spool of plastic in {mau} mounted on a 3D printer",
    motDe: "One piece is fine",
    mot: "A mould only pays off after a few hundred pieces. 3D printing needs no mould, so we take orders from a single piece.",
    motY: [
      ["You approve the drawing", "We send a drawing of your item. You check every accent before the printer starts."],
      ["Our mistake, our cost", "Wrong text or colour compared with the approved drawing: we remake it or refund you."],
      ["Groups work too", "Ten people means ten pieces with ten names. They do not have to match."],
    ],
    ganDe: "Up close, you will see layers",
    ganTa:
      "The printer stacks thin layers of plastic, so the sides show fine lines like wood grain. They are the mark of 3D printing, not scratches.",
    riengDe: "Need something nobody sells?",
    riengTa:
      "A tray that fits your drawer, a stand, a replacement for a lost cap. Send a photo or measurements. We quote the modelling fee first and start only after you agree.",
    riengNut: "Tell us what you need",
    hoiDap: "Before you order",
  },
  tatCaMon: {
    tieuDe: "3D printed items with your name",
    moTa: "Standing names, name keychains, desk letters and little houses. Each has a price, size, lead time, plastic colours and a lettering preview.",
  },
  xem: {
    moTa: (ten) =>
      `Preview of the ${ten.toLowerCase()} with the name, style and colour already chosen. The link opens this exact version, with a reference code.`,
  },
  cachDat: {
    tieuDe: "How to order",
    moDau:
      "Tell us three things: which item, what text, and when you need it. The machine starts only after you have seen the image and agreed.",
    buocDe: "The steps",
    buoc: (coc, sua, giao) => [
      {
        de: "Pick an item, type the text",
        ta: "Open an item, type a name, choose a colour. The preview changes as you type and warns you if the text is too long.",
      },
      {
        de: "Send us the message",
        ta: "The site writes a message with all your choices and a reference code. Send it on the chat app you use.",
      },
      {
        de: "Check the approval image",
        ta: `We send an image, the price and the delivery date. Check every accent. ${sua} rounds of changes are free.`,
      },
      {
        de: "Pay the deposit",
        ta: `Personalised items need a ${coc}% deposit. The machine starts once we receive it.`,
      },
      {
        de: "See a photo of the real item",
        ta: "When it is done we photograph your item and send you the picture. If something looks off, tell us then.",
      },
      {
        de: "Receive it",
        ta: `We ship it, usually ${giao} to arrive. You already know the delivery fee from when you ordered.`,
      },
    ],
    ngayDe: "How long each item takes",
    ngayTa: (giao) => `Counted from when you approve the image. Add ${giao} for delivery.`,
    ngayCot: ["Item", "Made in", "Price"],
    hanDe: "Order cutoffs by occasion",
    hanTa:
      "Close to a holiday the printers are full and couriers are overloaded, so we stop taking orders a few days early. Gifts without a date can be ordered any time.",
    motDe: "One piece is fine",
    mot: "A mould only pays off after a few hundred pieces. 3D printing needs no mould, so we take orders from a single piece.",
    motLink: { mon: "One item with your name", nhom: "A group, one name each", rieng: "An item to your measurements" },
    guiDe: "What to send so we can answer right away",
    gui: [
      "The item name or a preview link from this site.",
      "The text to print, with all accents and the right capitals.",
      "The quantity. For several names, one name per line.",
      "The date you need it, and the city or province it goes to.",
    ],
    themDe: "Read before you pay a deposit",
    nut: "See the items",
  },
  hoiDap: {
    tieuDe: "Questions and answers",
    moDau: "What people usually ask before ordering. If your question is not here, message us.",
    nhom: {
      "dat-hang": "Ordering",
      "chu-khac": "Text and shapes",
      nhua: "Plastic and care",
      "giao-doi": "Delivery and returns",
    },
    xemThem: "See all questions",
    xemNhua: "See colours and plastics",
  },
  mauNhua: {
    tieuDe: "PLA, PETG and the colours you can pick",
    moDau:
      "Each item is printed in one plastic colour. The colour is in the plastic, not painted on. Pick one here and the whole site follows, on every item you open.",
    mauDe: (n) => (n > 1 ? `${n} plastic colours` : "One plastic colour"),
    mauTa:
      "Illustrations, coloured on a computer as a preview. Real plastic looks slightly different, white and black most of all.",
    mauTaThat:
      "Photos of pieces we have printed. Colours still look slightly different on a screen, white and black most of all.",
    loaiDe: "PLA or PETG",
    loai: [
      "PLA is a stiff plastic made from plant starch. It keeps lettering crisp and suits items for a desk or shelf.",
      "PETG is related to the plastic in water bottles. It bends more and handles heat and knocks better than PLA, so it suits items for your pocket or the porch.",
    ],
    cot: ["Type", "Good for", "Softens at", "Keep in mind"],
    bang: [
      ["PLA", "Desk and shelf items", "about 60°C", "Keep indoors, avoid a closed car at midday"],
      ["PETG", "Keychains, porch items", "about 80°C", "Bends more than PLA, slightly glossy"],
    ],
    monDe: "Which item uses which plastic",
    khac: "If your item will live somewhere else, message us and we can change the plastic.",
    vanDe: "Print layers",
    van: [
      "The machine lays down thin layers of plastic on top of each other, so up close you see fine lines. They are a mark of 3D printing, not scratches.",
      "Items printed standing, like the little house, have lines running around the body. Items printed flat, like the keychain, have a flat face and lines on the edge.",
      "Thinner layers look smoother but take longer. If you need a smooth surface, tell us first and we quote the extra days and price.",
    ],
    hoiDe: "Questions about the plastic",
  },
  datNhom: {
    tieuDe: "Custom keychains for the whole group",
    moDau:
      "One name each, accents included, for a team, a café or a company. Paste the list from Excel or a chat, check every one, and message us once.",
    giaDe: "Prices and lead times",
    giaTa: "Prices are per piece. We give the finish date for the whole batch from the list you send.",
    giaCho: "Prices from 10 pieces are not set yet. Send your list and we quote for the whole batch.",
    cot: { mon: "Item", le: "Single price", ngay: "One piece takes" },
    tuMoc: (so) => `From ${so}`,
    chuaGia: "no price yet",
    buocDe: "From your list to the whole group",
    buoc: (coc, sua) => [
      "Paste the names, pick colours, send us the message.",
      `We quote the price and finish date and send an approval image of the full list. Check every name, ${sua} rounds of changes are free.`,
      `You pay a ${coc}% deposit and the machine starts.`,
      "We photograph the whole batch for you before delivery.",
    ],
    soatDe: "Check the list before you send it",
    soat: [
      "A short first name prints larger and clearer than a full name.",
      "Type every accent and capital letter. We print exactly what you send.",
      "If two people share a name, add an initial, for example An T. and An N.",
      "Keychains have small parts and are not for young children.",
    ],
    rieng: "Your group's names",
    riengTa:
      "The names stay in the browser tab you have open. The site does not send them to a server or put them in a link. We only see them when you send the message in the chat.",
    hoiDe: "Need more than a name?",
    hoiTa: "For a team logo or your own shape, tell us on the custom orders page.",
    hoiNut: "Keychains with your own shape",
  },
  lienHe: {
    tieuDe: "Message us",
    moDau:
      "We take orders and answer in the chat, so the approval image, the price and the delivery date stay on record for both of us.",
    kenhDe: "Pick the app you use",
    kenhTa: "Tap one and a message box opens. Write what you need, then send it.",
    viecDe: "What is it about",
    viec: {
      hoi: "Ask about an item",
      rieng: "Order something custom",
      nhieu: "Order for a group",
      loi: "Report a problem",
    },
  },
  lamRieng: {
    tieuDe: "Custom 3D printing",
    moDau:
      "If the item you need is not on the site, send us a photo, a sketch or measurements. We take simple parts such as drawer dividers, stands and replacement caps. We quote the modelling fee first and start only after you agree.",
    formDe: "Tell us about it",
    nhanDe: "What you can send",
    nhan: [
      {
        de: "Photos",
        ta: "Take one at the height of the object and one from above. Put a ruler or a phone next to it so we can judge the size.",
      },
      { de: "A hand sketch", ta: "Pen on paper is fine. Write each measurement next to its line." },
      {
        de: "A 3D file",
        ta: "STL, 3MF or STEP. If you downloaded it, send the original link too so we can check that the licence allows selling prints.",
      },
      { de: "Your logo", ta: "SVG or PDF is sharpest. A PNG with a transparent background also works." },
    ],
    giaDe: "How we price it",
    gia: [
      "It depends on modelling work, size, amount of plastic and machine hours. For several identical pieces, the modelling is charged once.",
      "You get a quote before we start. If it does not suit you, just say no.",
    ],
    soDe: "Modelling fee, changes and accuracy",
    so: (coc, sua, saiSo, canh) => [
      {
        de: "Modelling fee",
        ta: "We look at your photos and measurements, then quote. Modelling starts after you agree.",
      },
      { de: "Changes", ta: `${sua} rounds are free. Switching to a different item counts as a new model.` },
      { de: "Accuracy", ta: `Within ${saiSo} mm of the image you approve. If it must fit tighter, tell us first.` },
      { de: "Largest single piece", ta: `Up to ${canh} cm per side. Anything longer is printed in parts and joined.` },
      { de: "Deposit", ta: `${coc}% once you approve the image. The machine starts after we receive it.` },
    ],
    doDe: "How to measure",
    do: [
      "Use a rigid ruler or calipers and note every millimetre. A soft tape can be a few millimetres off.",
      "If it fits into something you own, measure the gap, not the old worn or bent part.",
      "Take a photo with a ruler right against the object and the camera facing it straight on.",
      "We work from the numbers you send. Measure twice before you send them.",
    ],
    khongDe: "What we do not make",
    khong: [
      "Other people's characters, logos or designs without permission.",
      "Weapons, weapon parts and anything likely to injure someone.",
      "Food containers, toys and other items for children.",
      "Parts under heavy load or heat, such as vehicle parts and pot stands.",
      "Lamps, sockets and anything with wiring.",
    ],
    sanDe: "We may already have it",
  },
  chinhSach: {
    nhap: "Draft. We may still change these terms before we open.",
    khac: "Other policies",
  },
  ngay: {
    capNhat: (ngay) => `Updated ${ngay}`,
  },
  nguonMau: {
    tieuDe: "Design and photo credits",
    moDau:
      "We design the items on this site ourselves. Pictures marked “Drawing” are ours too. The photos are illustrations by other people. We will replace all of them with photos of our own prints.",
    mauDe: "Licensed designs",
    mauTa: "Tap a design name to open the designer's original page.",
    doiDe: "What we change",
    doi: [
      "We add the text you order.",
      "We scale the item up or down or change the colour to match your order.",
      "If the original is under CC BY-SA, our edited file is under that same licence.",
      "None of the designers here endorse or are connected with us.",
    ],
    anhDe: "Photos",
    anhTa: "Photos come from Unsplash, under the Unsplash License. Tap one to open the original.",
    chuaRo: "photographer not identified yet",
    tacGiaDe: "Did you take one of these?",
    tacGiaTa: "If you want your credit changed or your photo taken down, message us and we will do it.",
  },
  danhSach: {
    moTa: "Items you saved on this device, with the text, colour and quantity. Send the whole list to us in one message, no account needed.",
    ta: "Saved on this device, no account needed. Send the whole list to us in one message.",
  },
};
