import { Page } from "../components/Page";
import { Button } from "../components/Button";

export function CartScreen() {
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-bold">Cart</h2>
      <Page>
        <p>Bluetooth Headphones x 1</p>
        <p className="text-sm text-slate-500">Subtotal: $59.99</p>
      </Page>
      <Button label="Checkout" onClick={() => {}} />
    </div>
  );
}
