import Link from "next/link";

interface FooterProps {
  brandName: string;
  address: string;
}

export function Footer({ brandName, address }: FooterProps) {
  return (
    <footer className="border-t border-[#edeef0]/[0.08] bg-[#0d0e10]">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-4 py-8 text-[13px] text-[#7c818d] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-medium text-[#edeef0]">{brandName}</span>
          <span>{address}</span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <a
            href="#services"
            className="transition-colors hover:text-[#edeef0]"
          >
            Услуги
          </a>
          <a href="#process" className="transition-colors hover:text-[#edeef0]">
            Этапы
          </a>
          <a href="#booking" className="transition-colors hover:text-[#edeef0]">
            Контакты
          </a>
          <Link
            href="/admin"
            className="transition-colors hover:text-[#edeef0]"
          >
            Админка
          </Link>
        </div>
      </div>
    </footer>
  );
}
