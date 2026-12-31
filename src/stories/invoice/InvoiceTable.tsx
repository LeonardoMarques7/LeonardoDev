import { boxStyle, ease, formatAmount, type Box } from "../timing";
import { invoiceLines, invoiceTotal } from "./purchases";

export function InvoiceTable({ box, time, phone }: { box: Box; time: number; phone: boolean }) {
  // No celular só cabem três linhas, então a ordem de chegada fica
  const grouped = phone ? 0 : ease(27.4, 28.8, time);
  return (
    <div className="ui-page invoice" style={boxStyle(box)}>
      <div className="ui-title">
        <b>Fatura do cartão</b>
        <span className="ui-badge" data-tone="info">
          Total R$ {formatAmount(invoiceTotal(time))}
        </span>
      </div>
      <div className="invoice-table">
        <div className="invoice-row invoice-head">
          <span>Compra</span>
          {!phone && <span>Fornecedor</span>}
          <span>Valor</span>
          <span>Conta</span>
        </div>
        <div className="invoice-lines">
          {invoiceLines(time, grouped).map(({ purchase, row, opacity, isNew, fresh }) => (
            <div key={purchase.item} className="invoice-row" data-fresh={fresh || undefined} style={{ transform: `translateY(${(row * 100).toFixed(1)}%)`, opacity, zIndex: isNew ? 1 : 0 }}>
              <span>
                <b>{phone ? purchase.short : purchase.item}</b>
                {phone && <small>{purchase.supplier}</small>}
              </span>
              {!phone && <span>{purchase.supplier}</span>}
              <b>{formatAmount(purchase.amount)}</b>
              <span>
                <span className="ui-badge" data-tone={isNew ? "good" : undefined}>
                  {purchase.account}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
