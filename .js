
(() => {
    const cards = document.querySelectorAll('a[href*="/p/"]');

    const data = [...cards].map(card => {
        const quantity = card.parentElement
            ?.querySelector('div[style*="white-space: nowrap"]')
            ?.innerText?.trim() || "";

        const priceElements = card.parentElement
            ?.querySelectorAll('[dir="auto"]');

        const prices = [...(priceElements || [])]
            .map(el => el.innerText.trim())
            .filter(t => /^₹[\d,]+$/.test(t));

        return {
            name: card.innerText.split("\n")[0].trim(),
            quantity,
            originalPrice: prices[0] || "",
            sellingPrice: prices[1] || ""
        };
    }).filter(p => p.name);

    console.table(data);

    copy(
        ["Name,Quantity,Original Price,Selling Price",
         ...data.map(p =>
             `"${p.name}","${p.quantity}","${p.originalPrice}","${p.sellingPrice}"`
         )
        ].join("\n")
    );
})();
