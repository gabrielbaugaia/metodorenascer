import { useState } from "react";
import { NavLink, useLocation } from "@/lib/router-compat";
import {
  ClipboardList,
  Flame,
  Dumbbell,
  Apple,
  MessageCircle,
  MoreHorizontal,
  X,
  Camera,
  Brain,
  ChefHat,
  HeartPulse,
  User,
  Play,
  Settings,
  NotebookPen,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAnalytics } from "@/hooks/useAnalytics";
import { Button } from "@/components/ui/button";

const ICON_STROKE = 1.5;

/** Navegação principal — mesmos rótulos e destinos do menu lateral. */
const primaryNav = [
  { icon: Flame, label: "Hoje", href: "/dashboard" },
  { icon: Dumbbell, label: "Treino", href: "/treino" },
  { icon: Apple, label: "Nutrição", href: "/nutricao" },
  { icon: Camera, label: "Evolução", href: "/evolucao" },
];

const contentItems = [
  { icon: ChefHat, label: "Receitas", href: "/receitas" },
  { icon: Play, label: "Vídeos", href: "/videos" },
  { icon: Brain, label: "Mindset", href: "/mindset" },
];

const secondaryItems = [
  { icon: ClipboardList, label: "Meu protocolo", href: "/meu-protocolo" },
  { icon: HeartPulse, label: "Aeróbico", href: "/cardio" },
  { icon: NotebookPen, label: "Diário", href: "/nutricao-diario" },
  { icon: Activity, label: "Painel", href: "/renascer" },
  { icon: MessageCircle, label: "Suporte", href: "/atendimento" },
  { icon: ClipboardList, label: "Minhas Avaliações", href: "/minhas-avaliacoes" },
  { icon: Activity, label: "Movimento", href: "/minhas-avaliacoes-movimento" },
  { icon: User, label: "Meu Perfil", href: "/meu-perfil" },
  { icon: Settings, label: "Configurações", href: "/configuracoes" },
];

const moreItems = [...contentItems, ...secondaryItems];

export function BottomNav() {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const { trackMoreMenuOpened, trackContentHubOpened } = useAnalytics();

  const isMoreActive = moreItems.some((i) => location.pathname === i.href);

  return (
    <>
      {/* Overlay */}
      {moreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-sidebar/45"
          onClick={() => setMoreOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* "Mais" drawer — slides up from above the nav bar */}
      <div
        className={cn(
          "md:hidden fixed left-0 right-0 z-50 max-h-[calc(100dvh-8rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain bg-card border-t border-border rounded-t-2xl shadow-xl transition-transform duration-200",
          moreOpen ? "translate-y-0" : "translate-y-full pointer-events-none",
        )}
        style={{ bottom: "calc(4rem + env(safe-area-inset-bottom))" }}
        aria-hidden={!moreOpen}
      >
        <div className="px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {[
            { label: "Conteúdos", items: contentItems },
            { label: "Mais", items: secondaryItems },
          ].map((group) => (
            <div key={group.label} className="mb-3 last:mb-0">
              <p className="text-[10px] font-medium tracking-widest text-muted-foreground mb-2 uppercase">
                {group.label}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      onClick={() => {
                        if (group.label === "Conteúdos") trackContentHubOpened("mobile");
                        setMoreOpen(false);
                      }}
                      className={cn(
                        "flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-3 text-center transition-colors duration-200",
                        isActive
                          ? "bg-foreground/10 text-foreground"
                          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      <item.icon className="h-5 w-5" strokeWidth={ICON_STROKE} aria-hidden="true" />
                      <span className="text-[10px] font-medium leading-tight">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-sidebar text-sidebar-foreground border-t border-sidebar-border pb-[env(safe-area-inset-bottom)]"
        aria-label="Navegação principal"
      >
        <div className="flex items-center justify-around h-16 px-2">
          {primaryNav.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <NavLink
                key={item.href}
                to={item.href}
                onClick={() => moreOpen && setMoreOpen(false)}
                className={cn(
                  "flex h-full min-h-11 flex-1 flex-col items-center justify-center gap-0.5 transition-colors duration-200",
                  isActive ? "text-primary" : "text-sidebar-foreground/55",
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <item.icon className="h-5 w-5" strokeWidth={ICON_STROKE} aria-hidden="true" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </NavLink>
            );
          })}

          {/* Mais button */}
          <Button
            variant="ghost"
            onClick={() => {
              setMoreOpen((prev) => {
                if (!prev) trackMoreMenuOpened("mobile");
                return !prev;
              });
            }}
            aria-expanded={moreOpen}
            aria-label={moreOpen ? "Fechar mais módulos" : "Abrir mais módulos"}
            className={cn(
              "flex h-full min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-none px-0 transition-colors duration-200",
              moreOpen || isMoreActive ? "text-primary" : "text-sidebar-foreground/55",
            )}
          >
            {moreOpen ? (
              <X className="h-5 w-5" strokeWidth={ICON_STROKE} aria-hidden="true" />
            ) : (
              <MoreHorizontal className="h-5 w-5" strokeWidth={ICON_STROKE} aria-hidden="true" />
            )}
            <span className="text-[10px] font-medium">Mais</span>
          </Button>
        </div>
      </nav>
    </>
  );
}
