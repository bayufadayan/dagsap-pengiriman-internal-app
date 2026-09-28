import MyButton from "@/components/ui/MyButton";
import MainLayout from "@/layouts/MainLayout";

export default function PlaceHolderPage() {
  return (
    <MainLayout>
      <MyButton variant="solid" color="green" disabled>
        Ini Button Saya
      </MyButton>
    </MainLayout>
  );
}
