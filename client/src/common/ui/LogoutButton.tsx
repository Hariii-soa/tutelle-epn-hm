import { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "../../features/auth/AuthContext";
import { Button } from "./Button";
import { ConfirmDialog } from "./ConfirmDialog";

export function LogoutButton({ className = "" }: { className?: string }) {
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        className={`h-10 text-[13px] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#FC3D32]! hover:bg-[#FC3D32]! hover:text-white! hover:shadow-lg hover:shadow-[#FC3D32]/30 active:translate-y-0 hover:[&_svg]:translate-x-0.5 [&_svg]:transition-transform ${className}`}
        onClick={() => setOpen(true)}
      >
        <LogOut className="size-4" /> Déconnexion
      </Button>
      {open && (
        <ConfirmDialog
          tone="danger"
          title="Se déconnecter ?"
          confirmLabel="Se déconnecter"
          cancelLabel="Annuler"
          loading={busy}
          onClose={() => !busy && setOpen(false)}
          onConfirm={async () => {
            setBusy(true);
            await logout();
          }}
        >
          Votre session sera fermée. Vous devrez vous reconnecter pour accéder à l'application.
        </ConfirmDialog>
      )}
    </>
  );
}