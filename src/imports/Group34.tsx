import imgImage3 from "figma:asset/05ca5894f7198514cfadc30537c4934a6340d5f3.png";

export default function Group() {
  return (
    <div className="relative size-full">
      <div className="absolute h-[892px] left-0 top-0 w-[1577px]" data-name="image 3">
        <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgImage3} />
      </div>
      <div className="absolute h-[46px] left-[461px] top-[54px] w-[809px]" data-name="image 4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img alt="" className="absolute h-[1939.13%] left-[-79.85%] max-w-none top-[-117.39%] w-[194.93%]" src={imgImage3} />
        </div>
      </div>
    </div>
  );
}