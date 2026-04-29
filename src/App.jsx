import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Star } from "lucide-react";

const supabaseUrl = "https://hjdymibrntqjyuzchoay.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqZHltaWJybnRxanl1emNob2F5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0NTQxOTYsImV4cCI6MjA5MzAzMDE5Nn0.GKBLtToEzGfnBcAWqTkb_Z9jlLJqSsKg8-Lm1DkSzSw";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const styles = {
  page: {
    minHeight: "100vh",
    padding: "32px",
    fontFamily: "Inter, Arial, sans-serif",
    background: "#14151c",
    color: "#b8c0d0",
  },
  container: { maxWidth: "1180px", margin: "0 auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "28px",
    padding: "28px",
    border: "1px solid #2c2f3a",
    borderRadius: "24px",
    background: "linear-gradient(135deg, #1b1d27, #171821)",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
  },
  title: { margin: 0, fontSize: "48px", color: "#f4f4f5", letterSpacing: "-1px" },
  subtitle: { marginTop: "10px", fontSize: "18px", color: "#9ca3af" },
  panel: {
    border: "1px solid #2c2f3a",
    borderRadius: "22px",
    background: "#1a1c25",
    boxShadow: "0 18px 50px rgba(0,0,0,0.22)",
  },
  authPanel: { padding: "22px", minWidth: "320px" },
  grid: { display: "grid", gridTemplateColumns: "360px 1fr", gap: "24px", alignItems: "start" },
  sidebar: { padding: "22px" },
  bookCard: {
    cursor: "pointer",
    padding: "18px",
    borderRadius: "18px",
    border: "1px solid #303341",
    marginBottom: "14px",
    background: "#151720",
  },
  selectedBookCard: {
    border: "1px solid #d4af37",
    background: "#20202a",
    boxShadow: "0 0 0 3px rgba(212,175,55,0.12)",
  },
  content: { padding: "30px" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    margin: "7px 0",
    padding: "12px 14px",
    borderRadius: "12px",
    border: "1px solid #3a3d4b",
    background: "#11131a",
    color: "#e5e7eb",
    outline: "none",
    fontSize: "15px",
  },
  button: {
    marginTop: "8px",
    padding: "11px 18px",
    borderRadius: "12px",
    border: "none",
    background: "#d4af37",
    color: "#14151c",
    fontWeight: "700",
    cursor: "pointer",
    fontSize: "15px",
  },
  secondaryButton: {
    marginTop: "10px",
    padding: "9px 14px",
    borderRadius: "12px",
    border: "1px solid #3a3d4b",
    background: "transparent",
    color: "#b8c0d0",
    cursor: "pointer",
  },
  reviewCard: {
    padding: "18px",
    borderRadius: "18px",
    border: "1px solid #303341",
    background: "#151720",
    marginBottom: "14px",
  },
  muted: { color: "#8f98aa" },
};

function Stars({ value }) {
  return (
    <div style={{ display: "flex", gap: "4px" }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={22}
          color={star <= value ? "#d4af37" : "#4b5563"}
          fill={star <= value ? "#d4af37" : "transparent"}
        />
      ))}
    </div>
  );
}

function getAverageRating(bookId, reviews) {
  const bookReviews = reviews.filter((review) => review.book_id === bookId);
  if (bookReviews.length === 0) return "0.0";
  const sum = bookReviews.reduce((total, review) => total + review.rating, 0);
  return (sum / bookReviews.length).toFixed(1);
}

export default function App() {
  const [books, setBooks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: "" });
  const [authForm, setAuthForm] = useState({ email: "", password: "" });
  const [authMode, setAuthMode] = useState("login");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInitialData();

    supabase.auth.getUser().then(({ data }) => {
      setCurrentUser(data.user || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user || null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadInitialData() {
    setLoading(true);

    const { data: booksData, error: booksError } = await supabase
      .from("books")
      .select("*")
      .order("id", { ascending: true });

    const { data: reviewsData, error: reviewsError } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (booksError || reviewsError) {
      setMessage("Eroare la încărcarea datelor din Supabase.");
    } else {
      setBooks(booksData || []);
      setReviews(reviewsData || []);
      if (booksData && booksData.length > 0) {
  setSelectedBook(booksData[0]);
}
    }

    setLoading(false);
  }

  async function handleRegister(e) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email: authForm.email.trim(),
      password: authForm.password.trim(),
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setAuthForm({ email: "", password: "" });
    setMessage("Cont creat! Verifică emailul dacă Supabase cere confirmare.");
  }

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email: authForm.email.trim(),
      password: authForm.password.trim(),
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setAuthForm({ email: "", password: "" });
    setMessage("Te-ai conectat cu succes!");
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setMessage("Te-ai deconectat.");
  }

  async function submitReview(e) {
    e.preventDefault();
    setMessage("");

    if (!currentUser) {
      setMessage("Trebuie să fii conectat ca să lași review.");
      return;
    }

    if (!reviewForm.text.trim()) {
      setMessage("Scrie un review înainte să trimiți.");
      return;
    }

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        book_id: selectedBook.id,
        user_id: currentUser.id,
        rating: Number(reviewForm.rating),
        text: reviewForm.text.trim(),
      })
      .select()
      .single();

    if (error) {
      setMessage(error.message);
      return;
    }

    setReviews([data, ...reviews]);
    setReviewForm({ rating: 5, text: "" });
    setMessage("Review salvat în baza de date!");
  }

  if (loading) {
    return <div style={styles.page}>Se încarcă...</div>;
  }

  if (!selectedBook) {
    return <div style={styles.page}>Nu există cărți în baza de date.</div>;
  }

  const selectedReviews = reviews.filter((review) => review.book_id === selectedBook.id);

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>📚 Clubul nostru de carte</h1>
            <p style={styles.subtitle}>Recenzii, ratinguri și discuții pentru lecturile clubului.</p>
          </div>

          <div style={{ ...styles.panel, ...styles.authPanel }}>
            {currentUser ? (
              <div>
                <p style={styles.muted}>Conectat ca</p>
                <h2 style={{ marginTop: 0, color: "#f4f4f5", fontSize: "18px" }}>{currentUser.email}</h2>
                <button style={styles.secondaryButton} onClick={handleLogout}>Deconectare</button>
              </div>
            ) : (
              <div>
                <h2 style={{ marginTop: 0, color: "#f4f4f5" }}>
                  {authMode === "login" ? "Autentificare" : "Creează cont"}
                </h2>
                <form onSubmit={authMode === "login" ? handleLogin : handleRegister}>
                  <input
                    type="email"
                    placeholder="Email"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    style={styles.input}
                  />
                  <input
                    type="password"
                    placeholder="Parolă"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    style={styles.input}
                  />
                  <button type="submit" style={styles.button}>
                    {authMode === "login" ? "Intră în cont" : "Creează cont"}
                  </button>
                </form>
                <br />
                <button
                  style={styles.secondaryButton}
                  onClick={() => {
                    setAuthMode(authMode === "login" ? "register" : "login");
                    setMessage("");
                  }}
                >
                  {authMode === "login" ? "Nu ai cont? Creează unul" : "Ai deja cont? Autentifică-te"}
                </button>
              </div>
            )}
            {message && <p style={{ color: "#d4af37", marginBottom: 0 }}>{message}</p>}
          </div>
        </header>

        <main style={styles.grid}>
          <aside style={{ ...styles.panel, ...styles.sidebar }}>
            <h2 style={{ marginTop: 0, color: "#f4f4f5" }}>Cărți discutate</h2>
            {books.map((book) => (
              <div
                key={book.id}
                onClick={() => setSelectedBook(book)}
                style={{ ...styles.bookCard, ...(selectedBook.id === book.id ? styles.selectedBookCard : {}) }}
              >
                <h3 style={{ margin: "0 0 6px", color: "#f4f4f5" }}>{book.title}</h3>
                <p style={{ margin: "0 0 12px", ...styles.muted }}>{book.author}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <small>{reviews.filter((review) => review.book_id === book.id).length} review-uri</small>
                  <small>⭐ {getAverageRating(book.id, reviews)}</small>
                </div>
              </div>
            ))}
          </aside>

          <section style={{ ...styles.panel, ...styles.content }}>
            <p style={{ color: "#d4af37", margin: 0 }}>Cartea selectată</p>
            <h2 style={{ marginTop: "8px", marginBottom: "4px", fontSize: "42px", color: "#f4f4f5" }}>
              {selectedBook.title}
            </h2>
            <p style={{ fontSize: "22px", marginTop: 0, ...styles.muted }}>{selectedBook.author}</p>

            <div style={{ display: "flex", gap: "16px", alignItems: "center", margin: "22px 0" }}>
              <Stars value={Math.round(Number(getAverageRating(selectedBook.id, reviews)))} />
              <span>Rating mediu: {getAverageRating(selectedBook.id, reviews)} / 5</span>
            </div>

            <h2 style={{ color: "#f4f4f5" }}>Review-uri</h2>
            {selectedReviews.length === 0 && <p style={styles.muted}>Nu există încă review-uri pentru această carte.</p>}

            {selectedReviews.map((review) => (
              <div key={review.id} style={styles.reviewCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                  <h3 style={{ margin: 0, color: "#f4f4f5" }}>{review.user_id === currentUser?.id ? currentUser.email : "Membru club"}</h3>
                  <Stars value={review.rating} />
                </div>
                <p style={{ fontSize: "18px", lineHeight: "1.6" }}>{review.text}</p>
              </div>
            ))}

            <div style={{ marginTop: "30px", paddingTop: "22px", borderTop: "1px solid #303341" }}>
              <h2 style={{ color: "#f4f4f5" }}>Adaugă review</h2>
              {currentUser ? (
                <form onSubmit={submitReview}>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                    style={{ ...styles.input, maxWidth: "160px" }}
                  >
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <option key={rating} value={rating}>{rating} stele</option>
                    ))}
                  </select>
                  <textarea
                    placeholder="Scrie părerea ta despre această carte..."
                    value={reviewForm.text}
                    onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
                    style={{ ...styles.input, minHeight: "110px", resize: "vertical" }}
                  />
                  <button type="submit" style={styles.button}>Publică review</button>
                </form>
              ) : (
                <p style={styles.muted}>Conectează-te sau creează un cont ca să poți lăsa review.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
