async function addToWishlist(productId) {
  const res = await fetch('/api/wishlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: productId }),
  });
  if (res.status === 401) { window.location.href = '/login'; return; }
  const data = await res.json();
  alert(res.ok ? 'Saved to your wishlist.' : (data.error || 'Could not save item.'));
}

async function addToCart(productId, quantity = 1) {
  const res = await fetch('/api/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: productId, quantity }),
  });
  if (res.status === 401) { window.location.href = '/login'; return; }
  const data = await res.json();
  if (res.ok) { window.location.reload(); } else { alert(data.error || 'Could not add to bag.'); }
}

async function removeFromCart(productId) {
  await fetch('/api/cart/' + encodeURIComponent(productId), { method: 'DELETE' });
  window.location.reload();
}

async function removeFromWishlist(productId) {
  await fetch('/api/wishlist/' + encodeURIComponent(productId), { method: 'DELETE' });
  window.location.reload();
}

async function submitQuiz(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const answers = {};
  for (const [k, v] of form.entries()) {
    answers[k.replace('q_', '')] = Number(v);
  }
  const res = await fetch('/api/quiz/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  });
  if (res.status === 401) { window.location.href = '/login'; return; }
  const data = await res.json();
  const target = document.getElementById('quiz-result');
  if (!target) return;
  target.textContent = data.coupon
    ? `Score: ${data.result.score}/${data.result.total_questions}. Coupon unlocked: ${data.coupon.coupon_code} (${data.coupon.discount_percentage}% off).`
    : `Score: ${data.result.score}/${data.result.total_questions}. Try again to unlock a discount coupon.`;
}
