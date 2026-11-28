import Link from "next/link";
import { ArrowLeft, Wrench } from "@phosphor-icons/react/dist/ssr";

export default function AdminPlaceholderPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#121316] px-4 text-[#edeef0]">
      <div className="w-full max-w-[480px] space-y-5 rounded-[14px] border border-[#edeef0]/[0.08] bg-[#181a1e] p-8">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#22252b] text-[#f07a4f]">
          <Wrench size={20} weight="regular" />
        </div>
        <h1 className="text-[24px] leading-[1.2] font-medium tracking-[-0.02em]">
          Панель управления Контур Авто
        </h1>
        <p className="text-[14px] leading-[1.6] text-[#a1a5ae]">
          Полноценная админка для редактирования контента сайта, базы вопросов
          и ответов ассистента и модерации сообщений будет подключена после
          настройки Neon PostgreSQL на следующих этапах.
        </p>
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-[#edeef0] px-4 text-[14px] font-medium text-[#121316] transition-colors hover:bg-white"
        >
          <ArrowLeft size={16} weight="regular" />
          <span>Вернуться на сайт</span>
        </Link>
      </div>
    </div>
  );
}
