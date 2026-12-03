(() => {
    const seen = new Set();

    const parsePrice = text =>
        Number((text || "").replace(/[₹,\s]/g, "")) || 0;

    const parseQuantity = text => {
        if (!text) return 0;

        const s = text.toLowerCase().replace(/,/g, "");

        const multi = s.match(
            /(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(kg|g)\b/
        );

        if (multi) {
            const total = Number(multi[1]) * Number(multi[2]);
            return multi[3] === "kg" ? total * 1000 : total;
        }

        const single = s.match(
            /(\d+(?:\.\d+)?)\s*(kg|g)\b/
        );

        if (single) {
            const amount = Number(single[1]);
            return single[2] === "kg" ? amount * 1000 : amount;
        }

        return 0;
    };

    const cards = [...document.querySelectorAll('a[href*="/p/"]')];

    const data = cards.map(card => {
        const link = card.href.split("?")[0];

        if (seen.has(link)) return null;
        seen.add(link);

        let container = card;
        let quantityText = "";
        let prices = [];

        for (let i = 0; i < 7 && container; i++) {
            const text = container.innerText || "";

            const q = text.match(
                /\b\d+\s*x\s*\d+(?:\.\d+)?\s*(?:kg|g)\b|\b\d+(?:\.\d+)?\s*(?:kg|g)\b/i
            );

            const foundPrices = [
                ...text.matchAll(/₹\s*[\d,]+/g)
            ].map(m => parsePrice(m[0])).filter(Boolean);

            if (!quantityText && q) quantityText = q[0];

            if (foundPrices.length) {
                prices = [...new Set(foundPrices)];
            }

            if (quantityText && prices.length) break;
            container = container.parentElement;
        }

        const grams = parseQuantity(quantityText);

        const sellingPrice = prices.length
            ? Math.min(...prices)
            : 0;

        const name = (card.innerText || "")
            .split("\n")
            .map(x => x.trim())
            .filter(Boolean)[0] || "";

        if (!grams || !sellingPrice || !name) return null;

        return {
            name,
            quantity: quantityText,
            sellingPrice,
            gramsPerRupee: grams / sellingPrice,
            link
        };
    }).filter(Boolean);

    // Highest quantity per ₹1 first
    data.sort((a, b) => b.gramsPerRupee - a.gramsPerRupee);

    // ALL PRODUCTS - no 20 product limit
    const allProducts = data.map((p, i) => ({
        Rank: i + 1,
        Name: p.name,
        Quantity: p.quantity,
        "Price (₹)": p.sellingPrice,
        "Quantity per ₹1 (g)": p.gramsPerRupee.toFixed(3),
        Link: p.link
    }));

    console.log("FINAL ALL PRODUCTS LIST");
    console.table(allProducts);

    if (allProducts.length) {
        const headers = Object.keys(allProducts[0]);

        const csv = [
            headers.join(","),
            ...allProducts.map(row =>
                headers.map(h =>
                    `"${String(row[h]).replace(/"/g, '""')}"`
                ).join(",")
            )
        ].join("\n");

        copy(csv);

        console.log("Total products found:", allProducts.length);
        console.log("All products copied to clipboard!");
    } else {
        console.log("Products nahi mile. Page scroll karke dobara run karo.");
    }
})();
