import MainLayout from "@/layouts/MainLayout";
import { MyButton } from "@/components/ui/MyButton";

export default function PlaceHolderPage() {
  return (
    <MainLayout>
      <MyButton variant="solid" color="green" disabled>Ini Button Saya</MyButton>
    </MainLayout>
  );
}
