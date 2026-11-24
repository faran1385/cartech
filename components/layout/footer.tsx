import { Container } from "@/components/ui/container";
import type { Dictionary } from "@/lib/i18n/server";

export function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className="border-t border-border">
      <Container className="py-8 text-sm text-muted">
        © {dict.meta.title}. {dict.footer.rights}
      </Container>
    </footer>
  );
}
