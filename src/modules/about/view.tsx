import Image from "next/image";
import Link from "next/link";
import { Decor, PageClouds } from "@/modules/site/decor";
import { STORY_SPARKLES } from "@/modules/site/decor-markup";
import { ArrowRight } from "@/modules/site/icons";

const art = (file: string) => `/tulip/${file}`;

const VALUES = [
  {
    image: art("6cc99e6344ee266b72ff6ec9b5eac296.svg"),
    alt: "Trang sách nỉ tiệm váy với mái hiên sọc, búp bê, mũ và túi rời để dán",
    icon: art("9637f34dbded64b72e2f85510057f02b.svg"),
    tilt: "-2.5deg",
    color: "#E0577F",
    title: "Một thế giới nhỏ được tạo nên bằng yêu thương",
    text: "Mọi thứ bắt đầu từ những mảnh vải nỉ đầy màu sắc. Một chiếc váy xinh, một ô cửa nhỏ, một căn phòng ấm áp… Từng chi tiết được cắt ghép bằng tay, dần trở thành một thế giới nhỏ đang chờ bé đến khám phá.",
  },
  {
    image: art("6f5f97d46904e1f8ea7d28803505f995.svg"),
    alt: "Trang sách nỉ phòng ngủ có búp bê và tủ váy với những chiếc váy rời để dán",
    icon: art("1fce55049b82184e1b409e6277ef5154.svg"),
    tilt: "2deg",
    color: "#B0477A",
    title: "Mỗi em bé là một người kể chuyện",
    text: "Hôm nay, bé là cô công chúa đang chọn chiếc váy yêu thích. Ngày mai, bé lại trở thành chủ nhân của một căn nhà nhỏ. Không có kịch bản viết sẵn, cũng chẳng có đúng hay sai. Chỉ có trí tưởng tượng hồn nhiên của bé tự do viết tiếp những câu chuyện của riêng mình.",
  },
  {
    image: art("bf45daeb3a5cd050952703b5d544c5da.svg"),
    alt: "Trang sách nỉ nhà bếp có tủ lạnh mở đầy đồ ăn và bàn tiệc sinh nhật",
    icon: art("d1c520a57527acac83cc8054b0fe93bc.svg"),
    tilt: "-1.5deg",
    color: "#C2553B",
    title: "Cất giữ những ngày thơ bé",
    text: "Một buổi chiều bên mẹ, một bữa tiệc tưởng tượng cùng ba, những tiếng cười khi cả nhà cùng chơi. Tulip mong rằng những trang sách nhỏ không chỉ mang đến niềm vui hôm nay, mà còn lưu giữ những khoảnh khắc dịu dàng của tuổi thơ mai sau.",
  },
];

const STEPS = [
  {
    tint: "#FFFFFF",
    title: "Phác thảo",
    text: "Chọn chủ đề, vẽ từng căn phòng, nhân vật và đồ vật để bé dán.",
  },
  {
    tint: "#FBD3CB",
    title: "Cắt vải",
    text: "Cắt từng mảnh nỉ theo khuôn, phối màu cho từng trang sách.",
  },
  {
    tint: "#FCE1EA",
    title: "Dán & ghép",
    text: "Ghép phông nền và gắn lớp dán để mảnh nỉ bám chắc mà vẫn dễ gỡ.",
  },
  {
    tint: "#FFFFFF",
    title: "Kiểm tra",
    text: "Thử gỡ, dán từng mảnh nhiều lần trước khi sách đến tay bé.",
  },
];

function Scallop({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 26"
      preserveAspectRatio="none"
      className="tl-scallop"
      style={flip ? { transform: "scaleY(-1)" } : undefined}
    >
      <path
        d="M0 26 L0 14.3 C24.0 1.3 56.0 1.3 80.0 14.3 C104.0 3.9 136.0 3.9 160.0 14.3 C184.0 1.3 216.0 1.3 240.0 14.3 C264.0 3.9 296.0 3.9 320.0 14.3 C344.0 1.3 376.0 1.3 400.0 14.3 C424.0 3.9 456.0 3.9 480.0 14.3 C504.0 1.3 536.0 1.3 560.0 14.3 C584.0 3.9 616.0 3.9 640.0 14.3 C664.0 1.3 696.0 1.3 720.0 14.3 C744.0 3.9 776.0 3.9 800.0 14.3 C824.0 1.3 856.0 1.3 880.0 14.3 C904.0 3.9 936.0 3.9 960.0 14.3 C984.0 1.3 1016.0 1.3 1040.0 14.3 C1064.0 3.9 1096.0 3.9 1120.0 14.3 C1144.0 1.3 1176.0 1.3 1200.0 14.3 C1224.0 3.9 1256.0 3.9 1280.0 14.3 C1304.0 1.3 1336.0 1.3 1360.0 14.3 C1384.0 3.9 1416.0 3.9 1440.0 14.3 L1440 26 Z"
        fill="#F4BFD1"
      />
    </svg>
  );
}

export function About() {
  return (
    <>
      <PageClouds />
      <section className="tl-wrap tl-about-hero">
        <div className="tl-about-copy">
          <span className="tl-pill">Về Tulip</span>
          <h1>
            <span>Những cuốn</span>
            <span>sách nhỏ</span>
            <span className="tl-script">để bé dán nên câu chuyện của mình</span>
          </h1>
          <p>
            Mỗi trang sách Tulip là một căn phòng nhỏ. Bé gỡ từng mảnh nỉ, dán
            vào chỗ mình thích và tự kể câu chuyện của riêng mình — hôm nay là
            bữa sáng, mai là tiệc sinh nhật.
          </p>
          <Link href="/products" className="tl-btn tl-btn-dark">
            Xem các cuốn sách
            <ArrowRight />
          </Link>
          <svg
            aria-hidden="true"
            viewBox="0 0 120 90"
            className="tl-about-arrow"
          >
            <path
              d="M8 12c30 4 58 18 70 44"
              fill="none"
              stroke="#E0577F"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M66 50l13 9 3-15"
              fill="none"
              stroke="#E0577F"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="tl-about-cover">
          <div className="tl-about-arch felt" />
          <Image
            className="sticker tl-about-book"
            src={art("4f77600615fc7e79b33d8a5acb5b2663.svg")}
            alt="Bìa sách nỉ Tulip với bông hoa tulip cắt dán"
            width={390}
            height={420}
            priority
          />
          <span
            className="sticker tl-tag"
            style={{ left: "6%", top: 120, rotate: "-8deg" }}
          >
            Gỡ ra · Dán vào
          </span>
          <span
            className="sticker tl-tag"
            style={{
              right: "2%",
              top: 300,
              background: "#FBD3CB",
              rotate: "6deg",
            }}
          >
            Nhập vai kể chuyện
          </span>
          <span
            className="sticker tl-tag"
            style={{
              left: "10%",
              bottom: 70,
              background: "#F8D0DC",
              rotate: "-4deg",
            }}
          >
            Không màn hình
          </span>
          <Image
            src={art("1fce55049b82184e1b409e6277ef5154.svg")}
            alt=""
            width={64}
            height={64}
            className="floaty tl-about-flower"
          />
        </div>
      </section>

      <section className="tl-about-values" aria-labelledby="values-title">
        <div className="tl-center-head">
          <span className="tl-script">
            Nơi những câu chuyện tuổi thơ bắt đầu
          </span>
          <h2 id="values-title">Từ những điều nhỏ bé</h2>
        </div>
        {VALUES.map((value, index) => (
          <div
            key={value.title}
            className={index % 2 ? "tl-value tl-value-flip" : "tl-value"}
          >
            <div className="tl-value-art">
              <Image
                className="sticker"
                src={value.image}
                alt={value.alt}
                width={460}
                height={330}
                style={{ transform: `rotate(${value.tilt})` }}
              />
            </div>
            <div className="tl-value-copy">
              <div className="tl-value-number">
                <Image src={value.icon} alt="" width={64} height={64} />
                <span style={{ color: value.color }}>0{index + 1}</span>
              </div>
              <h3 style={{ color: value.color }}>{value.title}</h3>
              <p>{value.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section
        id="quy-trinh"
        className="tl-process"
        aria-labelledby="process-title"
      >
        <Scallop />
        <div className="felt tl-process-band">
          <div className="tl-wrap tl-process-inner">
            <div className="tl-process-head">
              <h2 id="process-title">Một cuốn sách vải ra đời như thế nào</h2>
              <span className="tl-script">cắt · dán · thử · gửi</span>
            </div>
            <div className="tl-steps-wrap">
              <div className="tl-steps-line" aria-hidden="true" />
              <Image
                src={art("9637f34dbded64b72e2f85510057f02b.svg")}
                alt=""
                width={76}
                height={76}
                className="tl-steps-icon"
              />
              <ol className="tl-steps">
                {STEPS.map((step, index) => (
                  <li key={step.title}>
                    <span
                      className="tl-pinked tl-step-number"
                      style={{
                        backgroundColor: step.tint,
                        borderColor: step.tint,
                        outlineColor: step.tint,
                      }}
                    >
                      0{index + 1}
                    </span>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
        <Scallop flip />
      </section>

      <section className="tl-manifesto" aria-labelledby="manifesto-title">
        <span className="tl-script">Điều Tulip luôn tin</span>
        <h2 id="manifesto-title">
          <span>Tuổi thơ đẹp nhất khi</span>
          <span>
            trí tưởng tượng được{" "}
            <span className="tl-underline">
              tự do.
              <svg
                aria-hidden="true"
                viewBox="0 0 300 24"
                preserveAspectRatio="none"
              >
                <path
                  d="M4 16c40-10 80-12 120-6s90 6 172-6"
                  fill="none"
                  stroke="#F7A8C4"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
        </h2>
        <p>
          Một căn nhà nhỏ, một chiếc váy xinh, một bữa tiệc do bé tự nghĩ ra.
          Tulip tạo nên những thế giới nhỏ để bé tự do viết tiếp câu chuyện của
          mình, và để ba mẹ có thêm những khoảnh khắc bước vào thế giới ấy cùng
          bé.
        </p>
        <Image
          src={art("27a54e2695f3f42850fa72f5679f4c7b.svg")}
          alt=""
          width={190}
          height={190}
          className="sticker floaty tl-manifesto-left"
        />
        <Image
          src={art("82b0ffb3685c0137701d8369b1e44edc.svg")}
          alt=""
          width={160}
          height={160}
          className="sticker floaty tl-manifesto-right"
        />
      </section>

      <section className="tl-scene" aria-labelledby="scene-title">
        <div className="tl-scene-art">
          <Image
            src={art("12b3c63a644e643e222e7b7723991a1f.webp")}
            alt="Mẹ và bé cùng đọc cuốn sách nỉ tiệm váy trên giường, cửa sổ đêm có trăng và lâu đài, dây sao treo lấp lánh, thỏ bông và đèn ngủ"
            width={1059}
            height={788}
            sizes="(max-width: 860px) 100vw, 860px"
          />
          <Decor className="tl-scene-sparkles" html={STORY_SPARKLES} />
        </div>
        <div className="tl-scene-copy">
          <span className="tl-script">Khi những vì sao lên đèn</span>
          <h2 id="scene-title">
            <span>Thêm một câu chuyện,</span>
            <span>thêm một chút yêu thương.</span>
          </h2>
          <p>
            Trước khi khép lại một ngày, hãy cùng bé mở ra một thế giới nhỏ. Nơi
            những câu chuyện được kể bằng trí tưởng tượng, bằng tiếng cười và
            bằng những phút giây có nhau.
          </p>
          <Link href="/products" className="tl-btn tl-btn-dark">
            Chọn câu chuyện cho bé
            <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
