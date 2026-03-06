import svgPaths from "./svg-suz785kdd2";

function Frame() {
  return <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[108px] left-1/2 top-[calc(50%+52px)] w-[364px]" />;
}

function Group() {
  return (
    <div className="-translate-x-1/2 -translate-y-1/2 absolute contents left-1/2 top-[calc(50%+52px)]">
      <Frame />
    </div>
  );
}

function Frame6() {
  return <div className="absolute h-[87.168px] left-[-53.27px] top-[-12.11px] w-[401.943px]" />;
}

function Frame5() {
  return (
    <div className="absolute h-[87.168px] left-[50px] top-[-53.25px] w-[292.982px]">
      <Frame6 />
    </div>
  );
}

function Frame3() {
  return (
    <div className="content-stretch flex gap-[23.228px] items-center relative shrink-0">
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
    </div>
  );
}

function Frame2() {
  return (
    <div className="content-stretch flex gap-[20.647px] items-center relative shrink-0">
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
    </div>
  );
}

function Frame1() {
  return (
    <div className="content-stretch flex gap-[12.904px] items-center relative shrink-0 w-full">
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
      <div className="bg-[rgba(255,217,152,0.72)] h-[7.743px] shrink-0 w-[33.551px]" />
    </div>
  );
}

function Frame4() {
  return (
    <div className="absolute content-stretch flex flex-col gap-[15.485px] h-[60.145px] items-center left-[104.39px] top-[300.05px] w-[191.891px]">
      <Frame3 />
      <Frame2 />
      <Frame1 />
    </div>
  );
}

function Group1() {
  return (
    <div className="absolute contents left-[50px] top-[226.32px]">
      <div className="absolute inset-[63.84%_12.37%_-13.52%_12.76%]" data-name="Vector">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 293.51 176.106">
          <path d={svgPaths.p2d697c70} fill="var(--fill-0, black)" id="Vector" />
        </svg>
      </div>
      <Frame4 />
    </div>
  );
}

function Group2() {
  return (
    <div className="-translate-x-1/2 absolute contents left-[calc(50%+0.75px)] top-[140.81px]">
      <div className="-translate-x-1/2 absolute h-[168.059px] left-[calc(50%+0.56px)] rounded-[15.545px] top-[140.81px] w-[216.914px]" style={{ backgroundImage: "linear-gradient(90.4279deg, rgb(255, 221, 162) 8.4341%, rgb(191, 155, 92) 100.77%)" }} />
      <Group1 />
    </div>
  );
}

function StreamlineSharpTypewriter() {
  return (
    <div className="-translate-x-1/2 -translate-y-1/2 absolute h-[354.494px] left-1/2 top-[calc(50%-12.75px)] w-[392px]" data-name="streamline-sharp:typewriter">
      <Frame5 />
      <p className="absolute font-['Kyiv*Type_Serif:Bold',sans-serif] font-bold leading-[normal] left-[calc(50%-196px)] text-[97.34px] text-[rgba(0,0,0,0.67)] top-[calc(50%-186.5px)]" style={{ fontVariationSettings: "'CONT' 0" }}>
        Penship
      </p>
      <Group2 />
    </div>
  );
}

export default function PenshipLogo() {
  return (
    <div className="bg-[#f4a825] overflow-clip relative rounded-[71px] size-full" data-name="penship-logo">
      <Group />
      <StreamlineSharpTypewriter />
    </div>
  );
}