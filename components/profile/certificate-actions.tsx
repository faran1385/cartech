import {
  Download,
  Ellipsis,
  Eye,
  Image as ImageIcon,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Menu } from "@/components/ui/menu";
import type { ProfileContent } from "@/lib/i18n/server";

type Props = { href: string; text: ProfileContent["certificates"] };

const iconClass = "size-[18px] flex-none";

/**
 * View, PDF, image and print. Desktop shows all four; phones show View and put
 * the rest in a menu. The certificate page does the work: ?action says which.
 */
export function CertificateActions({ href, text }: Props) {
  const actions = [
    {
      key: "pdf",
      label: text.pdf,
      menuLabel: text.downloadPdf,
      Icon: Download,
    },
    {
      key: "image",
      label: text.image,
      menuLabel: text.downloadImage,
      Icon: ImageIcon,
    },
    { key: "print", label: text.print, menuLabel: text.print, Icon: Printer },
  ];

  return (
    <div className="flex items-center gap-2">
      <Button
        href={href}
        className="h-12 flex-1 font-bold md:h-11 md:text-[15px]"
      >
        <Eye className={iconClass} strokeWidth={1.75} aria-hidden />
        {text.view}
      </Button>

      <div className="hidden items-center gap-2 md:flex">
        {actions.map(({ key, label, Icon }) => (
          <Button
            key={key}
            href={`${href}?action=${key}`}
            variant="tertiary"
            className="px-3.5 text-[15px] text-muted hover:text-foreground"
          >
            <Icon className={iconClass} strokeWidth={1.75} aria-hidden />
            {label}
          </Button>
        ))}
      </div>

      <div className="md:hidden">
        <Menu
          label={text.more}
          items={actions.map(({ key, menuLabel, Icon }) => ({
            href: `${href}?action=${key}`,
            label: menuLabel,
            icon: <Icon className={iconClass} strokeWidth={1.75} aria-hidden />,
          }))}
          triggerClassName="flex size-12 cursor-pointer items-center justify-center rounded-lg border border-border transition-colors hover:border-brand"
        >
          <Ellipsis className="size-5" aria-hidden />
        </Menu>
      </div>
    </div>
  );
}
