import sys
# Ghép storyboard: dựng khung bằng code thật rồi ghép. Từ thư mục phim:
#   (cd ../../lib && node core/render/still.mjs $PWD/../du-an/2026-12_goku-cau-rong-danh 3.0 9.3 11.95 13.3 15.34 17.6 19.9 22.3 25.4 29.8 32.2 41.8 --out <thư mục> --q nosub=1)
#   ../../lib/.venv/bin/python bang-mau/storyboard.py bang-mau/storyboard.jpg <thư mục>/
from PIL import Image, ImageDraw, ImageFont
S=sys.argv[2] if len(sys.argv) > 2 else 'out/sb/'; F='fonts/'
fb=ImageFont.truetype(F+'BarlowSemiCondensed-Bold.ttf',26); fm=ImageFont.truetype(F+'BarlowSemiCondensed-Medium.ttf',21); fs=ImageFont.truetype(F+'BarlowSemiCondensed-SemiBold.ttf',21)
fh=ImageFont.truetype(F+'BarlowSemiCondensed-Bold.ttf',40); fh2=ImageFont.truetype(F+'BarlowSemiCondensed-Medium.ttf',24)
P=[  # file, ô, giây, cảnh, mới?, khung, lời
 ('3.0','0–1','0–4,1','cau',0,'rộng · lia dọc bờ sông Hàn, Cân Đẩu Vân vụt qua','—'),
 ('9.3','4','8,3–10,3','truongcon',0,'trung · chéo, Trường Con dưới cổ rồng, kính loé','TC: Cháu tìm chú à?'),
 ('11.95','5','10,3–12,4','daoDau',1,'rộng NGANG · Goku đáp xuống mặt cầu, lao tới đấm 2 cú (phách 3, 4); TC đỡ bằng cẳng tay, không lùi','tiếng: đáp đất · vút · bốp ×2'),
 ('13.3','6','12,4–14,5','songPhi',1,'trung NGANG · Goku lùi, bật lên SONG PHI trúng tay đỡ (phách 3, khung tác động); TC trượt lùi 1 m','tiếng: vút · ẦM · ken két giày'),
 ('15.34','7','14,5–16,6','phanDon',1,'rộng NGANG, máy khoá theo TC · TC lao một bước, đấm phản (phách 2, khung tác động); Goku văng khỏi khung','tiếng: bốp nặng · vút xa'),
 ('17.6','8','16,6–18,6','thaiDuong',1,'trung CHÍNH DIỆN đẩy vào · Goku đáp lại đỉnh bướu, hai tay xoè hai bên trán, ánh tụ ở trán; phách 4: 2 hình tác động rồi trắng loá','Goku: Thái Dương Quyền!'),
 ('19.9','9','18,6–20,7','khongChoi',1,'trung · chéo · ánh trắng tắt dần, TC vẫn khoanh tay, kính đen hắt hai đốm sáng','TC: Chói gì đâu, cháu.'),
 ('22.3','10','20,7–22,8','tuKhi',0,'toàn chính diện đẩy vào · gom Kamehameha, đá nổi lên','Goku: Ka mê ha mê!'),
 ('25.4','12','24,8–26,9','ban',0,'trung ngang · HA! tia bắn, cột đèn bị quật','Goku: Ha!'),
 ('29.8','14','29,0–31,0','doi',0,'trung · tia đâm vào kính, dội lên đầu rồng, mặt cầu nứt','—'),
 ('32.2','15','31,0–33,1','rongPhun',0,'rộng · rồng quay đầu phun lửa về đỉnh bướu','Goku: Ơ kìa!'),
 ('41.8','19–20','39,3–43,4','ket',0,'khung dừng · TRƯỜNG CON THẮNG!','TC (ô 18): Kính chú mua ở chợ Hàn đấy, cháu ạ.'),
]
w,h,cap=640,360,118; cols=4; rows=3; top=110
im=Image.new('RGB',(cols*w+ (cols+1)*12, top+rows*(h+cap+12)+12),(18,14,26)); d=ImageDraw.Draw(im)
d.text((14,14),'GOKU vs TRƯỜNG CON · bản 3 · STORYBOARD (21 ô nhịp, 43,4 s, 116 BPM)',font=fh,fill=(255,226,140))
d.text((14,66),'Goku đáp xuống Cầu Rồng thử sức Trường Con: đấm bị đỡ, song phi bị đỡ, ăn một cú phản; Thái Dương Quyền không làm chú chói vì kính đen; Kamehameha bị chính cặp kính đó dội ngược.',font=fh2,fill=(220,214,236))
def wrap(t,f,W):
    out=[];cur=''
    for wd in t.split(' '):
        x=(cur+' '+wd).strip()
        if d.textlength(x,font=f)<=W: cur=x
        else: out.append(cur);cur=wd
    out.append(cur);return out
for k,(fn,o,gi,ten,moi,khung,loi) in enumerate(P):
    x=12+(k%cols)*(w+12); y=top+(k//cols)*(h+cap+12)
    im.paste(Image.open(S+f't_{fn}.jpg').resize((w,h)),(x,y))
    if moi: d.rectangle([x,y,x+w-1,y+h-1],outline=(255,190,60),width=5); d.rectangle([x+w-86,y+10,x+w-12,y+42],fill=(255,190,60)); d.text((x+w-78,y+12),'MỚI',font=fb,fill=(20,10,20))
    d.text((x+4,y+h+6),f'Ô {o} · {gi} s · {ten}',font=fb,fill=(255,226,140) if moi else (235,235,245))
    yy=y+h+38
    for ln in wrap(khung,fm,w-8)[:2]: d.text((x+4,yy),ln,font=fm,fill=(200,196,216)); yy+=24
    d.text((x+4,yy),loi,font=fs,fill=(140,230,255))
im.save(sys.argv[1],quality=88); print(im.size)
