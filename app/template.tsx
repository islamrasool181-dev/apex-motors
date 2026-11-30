import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Default template for all public showroom pages
export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
