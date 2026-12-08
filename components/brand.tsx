import Image from "next/image";

type BrandProps = { light?: boolean; text: string; image?: string };

export function Brand({ light = false, text, image }: BrandProps) {
  return (
    <a className={`brand${light ? " brand-light" : ""}`} href="#home" aria-label={`${text} home`}>
      {image ? (
        <Image className="brand-logo" src={image} alt={text} width={180} height={48} priority />
      ) : (
        text
      )}
    </a>
  );
}
