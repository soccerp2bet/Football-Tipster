import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  Shield,
  Handshake,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  UserRoundPlus,
  LogOut,
  Heart,
  Upload,
  Users,
  RefreshCw,
  Bell,
  Home,
  Trophy,
  UsersRound,
  UserRound
} from "lucide-react";

import { initializeApp } from "firebase/app";

import {
  getMessaging,
  getToken,
  onMessage,
  isSupported
} from "firebase/messaging";

import "./style.css";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const firebaseConfig = {
  apiKey: "AIzaSyB7FKWsGiLzjDLM9B-2qSW2f76MeS1e_DA",
  authDomain: "football-tipster-b8318.firebaseapp.com",
  projectId: "football-tipster-b8318",
  storageBucket: "football-tipster-b8318.firebasestorage.app",
  messagingSenderId: "411736042742",
  appId: "1:411736042742:web:993b7c50a9af50906650d7"
};

const firebaseApp = initializeApp(firebaseConfig);

function App() {
  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState("home");
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [isExpert, setIsExpert] = useState(false);
  const [plays, setPlays] = useState([]);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [users, setUsers] = useState([]);
  const [showUsers, setShowUsers] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState(null);

  const [tipsterRequests, setTipsterRequests] = useState([]);
  const [myTipsterRequest, setMyTipsterRequest] = useState(null);
  const [showRequests, setShowRequests] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [description, setDescription] = useState("");
  const [playUrl, setPlayUrl] = useState("");
  const [playOdds, setPlayOdds] = useState("");
  const [playStakePercent, setPlayStakePercent] = useState("");
  const [dailyBudget, setDailyBudget] = useState("");
  const [savingBudget, setSavingBudget] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [editingPlayId, setEditingPlayId] = useState(null);
  const [descriptionEditPlayId, setDescriptionEditPlayId] = useState(null);
  const [descriptionDraft, setDescriptionDraft] = useState("");
  const [savingDescription, setSavingDescription] = useState(false);
  const [replacementImage, setReplacementImage] = useState(null);
  const [replacementResult, setReplacementResult] = useState("won");
  const [screenshotLayout, setScreenshotLayout] = useState("below");
  const [updateComment, setUpdateComment] = useState("");
  const [updatingPlay, setUpdatingPlay] = useState(false);

  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [approvedTipsters, setApprovedTipsters] = useState([]);
  const [followedTipsterIds, setFollowedTipsterIds] = useState([]);
  const [followCounts, setFollowCounts] = useState({});
  const [followerLists, setFollowerLists] = useState({});
  const [loadingTipsters, setLoadingTipsters] = useState(false);
  const [homeAnnouncement, setHomeAnnouncement] = useState("👋 BENVENUTO SU FOOTBALL TIPSTER! ⚽　　|　　🔍 ANALISI APPROFONDITE DELLE PARTITE　　|　　🎯 PRONOSTICI E CONSIGLI　　|　　⚽ PREVIEW DEI BIG MATCH　　|　　📊 STATISTICHE E DATI　　|　　🏆 RISULTATI E AGGIORNAMENTI　　|　　🔥 NUOVE GIOCATE DEI NOSTRI TIPSTER　　|　　💡 ANALISI DI CORNER, GOL E CARTELLINI　　|　　🔞 IL GIOCO È VIETATO AI MINORI DI 18 ANNI. GIOCA CON RESPONSABILITÀ.");
  const [announcementDraft, setAnnouncementDraft] = useState("👋 BENVENUTO SU FOOTBALL TIPSTER! ⚽　　|　　🔍 ANALISI APPROFONDITE DELLE PARTITE　　|　　🎯 PRONOSTICI E CONSIGLI　　|　　⚽ PREVIEW DEI BIG MATCH　　|　　📊 STATISTICHE E DATI　　|　　🏆 RISULTATI E AGGIORNAMENTI　　|　　🔥 NUOVE GIOCATE DEI NOSTRI TIPSTER　　|　　💡 ANALISI DI CORNER, GOL E CARTELLINI　　|　　🔞 IL GIOCO È VIETATO AI MINORI DI 18 ANNI. GIOCA CON RESPONSABILITÀ.");
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
        setSession(currentSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      loadHomeAnnouncement();
      loadAccount();
      loadPlays();
      loadMyTipsterRequest();
      loadCommunityData();
    } else {
      setIsAdmin(false);
      setIsExpert(false);
      setPlays([]);
      setUsers([]);
      setShowUsers(false);
      setTipsterRequests([]);
      setMyTipsterRequest(null);
      setShowRequests(false);
      setApprovedTipsters([]);
      setFollowedTipsterIds([]);
      setFollowCounts({});
      setFollowerLists({});
    }
  }, [session]);

  // CONFIGURAZIONE NOTIFICHE
  useEffect(() => {
    let unsubscribe;
    let cancelled = false;

    async function setupNotifications() {
      if (!session?.user?.id) {
        setNotificationsEnabled(false);
        return;
      }

      try {
        if (!("Notification" in window)) return;
        if (!("serviceWorker" in navigator)) return;
        if (!(await isSupported())) return;

        if (Notification.permission !== "granted") {
          setNotificationsEnabled(false);
          return;
        }

        const registration = await navigator.serviceWorker.register(
          "/sw.js"
        );

        const messaging = getMessaging(firebaseApp);

        const token = await getToken(messaging, {
          vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
          serviceWorkerRegistration: registration
        });

        if (!token || cancelled) return;

        const { error } = await supabase
          .from("push_subscriptions")
          .upsert(
            {
              user_id: session.user.id,
              token,
              platform: "web",
              updated_at: new Date().toISOString()
            },
            { onConflict: "user_id,token" }
          );

        if (error) throw error;

        if (cancelled) return;

        setNotificationsEnabled(true);

        // IMPORTANTE:
        // Quando l'app è aperta non mostriamo una seconda
        // notifica di sistema. Firebase gestisce il messaggio.
        unsubscribe = onMessage(messaging, (payload) => {
          console.log(
            "Notifica ricevuta con app aperta:",
            payload
          );
        });

      } catch (error) {
        console.error("Errore controllo notifiche:", error);

        if (!cancelled) {
          setNotificationsEnabled(false);
        }
      }
    }

    setupNotifications();

    return () => {
      cancelled = true;

      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [session]);

  function isAdult(date) {
    if (!date) return false;

    const birth = new Date(date + "T00:00:00");
    const today = new Date();

    let age = today.getFullYear() - birth.getFullYear();
    const month = today.getMonth();

    if (
      month < birth.getMonth() ||
      (month === birth.getMonth() &&
        today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age >= 18 && birth <= today;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin
        });
        if (error) throw error;
        setMessage("Se l'indirizzo è registrato, riceverai un'email con il link per reimpostare la password.");
        return;
      }

      if (mode === "register") {
        if (!isAdult(birthDate)) {
          setMessage("Registrazione riservata ai maggiorenni (+18).");
          return;
        }

        if (password.length < 8) {
          setMessage("La password deve contenere almeno 8 caratteri.");
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { birth_date: birthDate }
          }
        });

        if (error) throw error;

        setMessage(
          data.session
            ? "Registrazione completata!"
            : "Controlla la tua email per confermare la registrazione."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message || "Si è verificato un errore.");
    } finally {
      setLoading(false);
    }
  }

  async function updateRecoveredPassword(e) {
    e.preventDefault();
    setMessage("");
    if (newPassword.length < 8) {
      setMessage("La nuova password deve contenere almeno 8 caratteri.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setRecoveryMode(false);
      setNewPassword("");
      setMessage("Password aggiornata correttamente.");
    } catch (error) {
      setMessage(error.message || "Non è stato possibile aggiornare la password.");
    } finally {
      setLoading(false);
    }
  }

  async function loadHomeAnnouncement() {
    const { data, error } = await supabase
      .from("home_announcement")
      .select("message")
      .eq("id", 1)
      .maybeSingle();
    if (error) {
      console.error("Errore caricamento messaggio di benvenuto:", error);
      return;
    }
    if (data?.message) {
      setHomeAnnouncement(data.message);
      setAnnouncementDraft(data.message);
    }
  }

  async function saveHomeAnnouncement() {
    if (!isAdmin) return;
    setSavingAnnouncement(true);
    setMessage("");
    try {
      const { error } = await supabase
        .from("home_announcement")
        .update({ message: announcementDraft.trim(), updated_at: new Date().toISOString() })
        .eq("id", 1);
      if (error) throw error;
      setHomeAnnouncement(announcementDraft.trim());
      setMessage("Messaggio dello striscione aggiornato.");
    } catch (error) {
      setMessage(error.message || "Errore durante il salvataggio del messaggio.");
    } finally {
      setSavingAnnouncement(false);
    }
  }

  async function loadAccount() {
    const userId = session?.user?.id;
    if (!userId) return;

    const { data: roles, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);

    if (roleError) {
      setMessage(
        "Errore nel controllo dei permessi: " + roleError.message
      );
      return;
    }

    const admin =
      roles?.some(item => item.role === "admin") ?? false;

    setIsAdmin(admin);

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("expert_approved, daily_budget")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      setMessage(
        "Errore nel controllo del profilo: " + profileError.message
      );
      return;
    }

    setIsExpert(profile?.expert_approved === true);
    setDailyBudget(profile?.daily_budget == null ? "" : String(profile.daily_budget));

    if (admin) {
      await loadUsers();
      await loadTipsterRequests();
    }
  }

  function getTipsterStats(tipsterId) {
    const tracked = plays.filter(play =>
      play.user_id === tipsterId &&
      Number(play.odds) > 1 &&
      Number(play.stake_amount) > 0 &&
      ["won", "lost", "void"].includes(play.result)
    );
    const calculate = items => {
      const won = items.filter(play => play.result === "won").length;
      const lost = items.filter(play => play.result === "lost").length;
      const voided = items.filter(play => play.result === "void").length;
      const staked = items.filter(play => play.result !== "void").reduce((sum, play) => sum + Number(play.stake_amount || 0), 0);
      const profit = items.reduce((sum, play) => {
        if (play.result === "won") return sum + Number(play.stake_amount) * (Number(play.odds) - 1);
        if (play.result === "lost") return sum - Number(play.stake_amount);
        return sum;
      }, 0);
      return {
        won, lost, voided, profit, staked,
        roi: staked > 0 ? profit / staked * 100 : 0,
        success: won + lost > 0 ? won / (won + lost) * 100 : 0
      };
    };
    const monthly = {};
    tracked.forEach(play => {
      const key = String(play.created_at || "").slice(0, 7);
      if (key) (monthly[key] ||= []).push(play);
    });
    return { total: calculate(tracked), monthly: Object.entries(monthly).sort((a,b) => b[0].localeCompare(a[0])).map(([month, items]) => ({ month, ...calculate(items) })) };
  }

  async function saveDailyBudget() {
    if (!session?.user?.id) return;
    const value = Number(dailyBudget);
    if (!Number.isFinite(value) || value <= 0) { setMessage("Inserisci un budget giornaliero valido."); return; }
    setSavingBudget(true);
    const { error } = await supabase.from("profiles").update({ daily_budget: value }).eq("id", session.user.id);
    setSavingBudget(false);
    if (error) { setMessage("Errore salvataggio budget: " + error.message); return; }
    setDailyBudget(String(value));
    setMessage("Budget giornaliero salvato.");
  }

  async function loadUsers() {
    const { data, error } = await supabase.rpc("admin_list_users");

    if (error) {
      setMessage("Errore elenco utenti: " + error.message);
      return;
    }

    setUsers(data || []);
  }

  async function deleteUserAccount(user) {
    if (!isAdmin || !session?.access_token) {
      setMessage("Operazione riservata all'amministratore.");
      return;
    }

    if (user.id === session.user.id || user.account_role === "admin") {
      setMessage("Gli account amministratore sono protetti.");
      return;
    }

    const confirmed = window.confirm(
      `Vuoi eliminare definitivamente l'account ${user.email}? Verranno rimossi anche i suoi contenuti e i dati collegati. L'operazione non può essere annullata.`
    );
    if (!confirmed) return;

    setDeletingUserId(user.id);
    setMessage("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "admin-delete-user",
        { body: { userId: user.id } }
      );

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setMessage("Account eliminato correttamente.");
      await loadUsers();
    } catch (error) {
      setMessage("Errore eliminazione account: " + (error?.message || "Errore sconosciuto."));
    } finally {
      setDeletingUserId(null);
    }
  }

  async function loadMyTipsterRequest() {
    if (!session?.user?.id) return;

    const { data, error } = await supabase
      .from("tipster_requests")
      .select("id, status, created_at")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      setMessage("Errore candidatura: " + error.message);
      return;
    }

    setMyTipsterRequest(data || null);
  }

  async function loadTipsterRequests() {
    const { data, error } = await supabase
      .from("tipster_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Errore caricamento candidature: " + error.message);
      return;
    }

    setTipsterRequests(data || []);
  }

  async function applyAsTipster() {
    if (!session?.user?.id) {
      setMessage("Devi accedere per candidarti.");
      return;
    }

    if (isExpert) {
      setMessage("Sei già un tipster approvato!");
      return;
    }

    if (myTipsterRequest?.status === "pending") {
      setMessage("Hai già una candidatura in attesa.");
      return;
    }

    const { error } = await supabase
      .from("tipster_requests")
      .insert({
        user_id: session.user.id
      });

    if (error) {
      setMessage("Errore invio candidatura: " + error.message);
      return;
    }

    setMessage("Candidatura inviata! Attendi l'approvazione.");
    await loadMyTipsterRequest();
  }

  async function reviewTipsterRequest(request, approved) {
    const newStatus = approved ? "approved" : "none";
    const requestStatus = approved ? "approved" : "rejected";

    const { error: roleError } = await supabase.rpc(
      "admin_set_expert_status",
      {
        p_user_id: request.user_id,
        p_status: newStatus
      }
    );

    if (roleError) {
      setMessage(
        "Errore aggiornamento ruolo: " + roleError.message
      );
      return;
    }

    const { error: requestError } = await supabase
      .from("tipster_requests")
      .update({
        status: requestStatus,
        reviewed_at: new Date().toISOString(),
        reviewed_by: session.user.id
      })
      .eq("id", request.id);

    if (requestError) {
      setMessage(
        "Ruolo aggiornato, ma errore nella candidatura: " +
          requestError.message
      );
      await loadTipsterRequests();
      return;
    }

    setMessage(
      approved
        ? "Tipster approvato! Ora può pubblicare."
        : "Candidatura rifiutata."
    );

    await loadTipsterRequests();
    await loadUsers();
  }

  async function loadCommunityData() {
    if (!session?.user?.id) return;

    setLoadingTipsters(true);
    setMessage("");

    const { data: tipsters, error: tipsterError } = await supabase
      .from("profiles")
      .select("id, username, bio, specialty, expert_approved, role, expert_status")
      .eq("role", "expert")
      .eq("expert_approved", true)
      .order("username", { ascending: true });

    if (tipsterError) {
      setMessage("Errore caricamento tipster: " + tipsterError.message);
      setLoadingTipsters(false);
      return;
    }

    const activeTipsters = (tipsters || []).filter(
      tipster => (tipster.expert_status || "").toLowerCase() !== "suspended"
    );

    // Aggiunge il profilo dell'amministratore corrente senza cambiarne il ruolo.
    const { data: ownProfile, error: ownProfileError } = await supabase
      .from("profiles")
      .select("id, username, bio, specialty, expert_approved, role, expert_status")
      .eq("id", session.user.id)
      .maybeSingle();

    if (ownProfileError) {
      setMessage("Errore caricamento profilo personale: " + ownProfileError.message);
      setLoadingTipsters(false);
      return;
    }

    if (
      ownProfile?.role === "admin" &&
      ownProfile.expert_approved === true &&
      !activeTipsters.some(item => item.id === ownProfile.id)
    ) {
      activeTipsters.push(ownProfile);
    }

    // Mostra subito i profili: un eventuale errore sui follow non deve
    // nascondere l'elenco dei tipster.
    setApprovedTipsters(activeTipsters);

    const { data: follows, error: followsError } = await supabase
      .from("tipster_follows")
      .select("follower_id, tipster_id");

    if (followsError) {
      setFollowCounts({});
      setFollowedTipsterIds([]);
      setFollowerLists({});
      setMessage("Tipster caricati. Errore nel caricamento dei follow: " + followsError.message);
      setLoadingTipsters(false);
      return;
    }

    const counts = {};
    (follows || []).forEach(follow => {
      counts[follow.tipster_id] = (counts[follow.tipster_id] || 0) + 1;
    });

    setFollowedTipsterIds(
      (follows || [])
        .filter(follow => follow.follower_id === session.user.id)
        .map(follow => follow.tipster_id)
    );
    setFollowCounts(counts);
    setLoadingTipsters(false);
  }

  async function toggleTipsterFollow(tipsterId) {
    if (!session?.user?.id) return;

    const isFollowing = followedTipsterIds.includes(tipsterId);

    if (isFollowing) {
      const { error } = await supabase
        .from("tipster_follows")
        .delete()
        .eq("follower_id", session.user.id)
        .eq("tipster_id", tipsterId);

      if (error) {
        setMessage("Errore nel rimuovere il follow: " + error.message);
        return;
      }

      setFollowedTipsterIds(current => current.filter(id => id !== tipsterId));
      setFollowCounts(current => ({
        ...current,
        [tipsterId]: Math.max(0, (current[tipsterId] || 0) - 1)
      }));
      setFollowerLists(current => {
        const updated = { ...current };
        delete updated[tipsterId];
        return updated;
      });
      return;
    }

    const { error } = await supabase
      .from("tipster_follows")
      .insert({
        follower_id: session.user.id,
        tipster_id: tipsterId
      });

    if (error) {
      setMessage("Errore nel seguire il tipster: " + error.message);
      return;
    }

    setFollowedTipsterIds(current => [...current, tipsterId]);
    setFollowCounts(current => ({
      ...current,
      [tipsterId]: (current[tipsterId] || 0) + 1
    }));
  }

  async function toggleFollowerList(tipsterId) {
    if (followerLists[tipsterId]) {
      setFollowerLists(current => {
        const updated = { ...current };
        delete updated[tipsterId];
        return updated;
      });
      return;
    }

    const { data: follows, error } = await supabase
      .from("tipster_follows")
      .select("follower_id")
      .eq("tipster_id", tipsterId);

    if (error) {
      setMessage("Errore caricamento follower: " + error.message);
      return;
    }

    const followerIds = (follows || []).map(item => item.follower_id);
    if (followerIds.length === 0) {
      setFollowerLists(current => ({ ...current, [tipsterId]: [] }));
      return;
    }

    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, username")
      .in("id", followerIds);

    if (profilesError) {
      setMessage("Errore caricamento profili follower: " + profilesError.message);
      return;
    }

    setFollowerLists(current => ({
      ...current,
      [tipsterId]: profiles || []
    }));
  }

  async function loadPlays() {
    const { data, error } = await supabase
      .from("plays")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Errore caricamento giocate: " + error.message);
      return;
    }

    const { data: likes, error: likesError } = await supabase
      .from("play_likes")
      .select("play_id,user_id");

    if (likesError) {
      setMessage("Errore caricamento cuori: " + likesError.message);
      return;
    }

    const { data: views, error: viewsError } = await supabase
      .from("play_views")
      .select("play_id,user_id");

    if (viewsError) {
      console.error("Errore caricamento visualizzazioni:", viewsError);
    }

    const viewCounts = (views || []).reduce((counts, view) => {
      counts[view.play_id] = (counts[view.play_id] || 0) + 1;
      return counts;
    }, {});

    const { data: comments, error: commentsError } = await supabase
      .from("play_comments")
      .select("id,play_id,user_id,comment,created_at")
      .order("created_at", { ascending: true });

    if (commentsError) {
      setMessage("Errore caricamento commenti: " + commentsError.message);
      return;
    }

    const currentUser = session?.user?.id;
    const authorIds = [...new Set([
      ...(data || []).map(play => play.user_id),
      ...(comments || []).map(comment => comment.user_id)
    ].filter(Boolean))];

    const { data: authors } = await supabase
      .from("profiles")
      .select("id,username")
      .in("id", authorIds);

    const authorsById = Object.fromEntries(
      (authors || []).map(author => [author.id, author])
    );
    const commentsByPlayId = (comments || []).reduce((grouped, comment) => {
      if (!grouped[comment.play_id]) grouped[comment.play_id] = [];
      grouped[comment.play_id].push({
        ...comment,
        author: authorsById[comment.user_id] || null
      });
      return grouped;
    }, {});
    const prepared = await Promise.all(
      (data || []).map(async play => {
        const { data: imageData } = await supabase
          .storage
          .from("giocate")
          .createSignedUrl(play.image_path, 3600);

        let originalImageData = null;
        if (play.original_image_path) {
          const { data } = await supabase
            .storage
            .from("giocate")
            .createSignedUrl(play.original_image_path, 3600);
          originalImageData = data;
        }

        const playLikes = (likes || []).filter(
          like => like.play_id === play.id
        );

        return {
          ...play,
          author: authorsById[play.user_id] || null,
          comments: commentsByPlayId[play.id] || [],
          imageUrl: imageData?.signedUrl || null,
          originalImageUrl: originalImageData?.signedUrl || null,
          likeCount: playLikes.length,
          liked: playLikes.some(
            like => like.user_id === currentUser
          ),
          viewCount: viewCounts[play.id] || 0
        };
      })
    );

    setPlays(prepared);
  }

  useEffect(() => {
    if (!session?.user?.id || plays.length === 0) return;

    const cards = document.querySelectorAll(".play-view-card[data-play-id]");
    if (!cards.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(async entry => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.25) return;

        const card = entry.target;
        observer.unobserve(card);
        const playId = card.dataset.playId;

        const { data, error } = await supabase
          .from("play_views")
          .upsert(
            { play_id: playId, user_id: session.user.id },
            { onConflict: "play_id,user_id", ignoreDuplicates: true }
          )
          .select("play_id");

        if (error) {
          console.error("Errore registrazione visualizzazione:", error);
          return;
        }

        if (data?.length) {
          setPlays(current =>
            current.map(play =>
              play.id === playId
                ? { ...play, viewCount: (play.viewCount || 0) + 1 }
                : play
            )
          );
        }
      });
    }, { threshold: [0.25] });

    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, [plays, session?.user?.id]);

  async function publishPlay(e) {
    e.preventDefault();

    const budgetValue = Number(dailyBudget);
    const oddsValue = Number(playOdds);
    const stakePercentValue = Number(playStakePercent);
    if (!Number.isFinite(budgetValue) || budgetValue <= 0) { setMessage("Imposta prima il tuo budget giornaliero nel Profilo."); return; }
    if (!Number.isFinite(oddsValue) || oddsValue <= 1) { setMessage("Inserisci una quota valida, superiore a 1."); return; }
    if (!Number.isFinite(stakePercentValue) || stakePercentValue <= 0 || stakePercentValue > 100) { setMessage("Inserisci uno stake percentuale tra 0,01 e 100."); return; }
    if (!selectedImage) {
      setMessage("Seleziona prima uno screenshot.");
      return;
    }

    if (!isAdmin && !isExpert) {
      setMessage("Non sei autorizzato a pubblicare.");
      return;
    }

    setPublishing(true);
    setMessage("");

    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const nextDayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const { data: todayPlays, error: todayPlaysError } = await supabase
      .from("plays")
      .select("stake_amount")
      .eq("user_id", session.user.id)
      .gte("created_at", dayStart.toISOString())
      .lt("created_at", nextDayStart.toISOString());

    if (todayPlaysError) {
      setPublishing(false);
      setMessage("Non riesco a verificare lo stake già utilizzato oggi: " + todayPlaysError.message);
      return;
    }

    const alreadyAllocated = (todayPlays || []).reduce(
      (sum, play) => sum + Number(play.stake_amount || 0), 0
    );
    const newStakeAmount = Math.round(budgetValue * stakePercentValue) / 100;
    if (alreadyAllocated + newStakeAmount > budgetValue + 0.001) {
      setPublishing(false);
      const remaining = Math.max(0, budgetValue - alreadyAllocated);
      setMessage(`Budget giornaliero superato. Oggi hai già allocato ${alreadyAllocated.toFixed(2)} €; ti restano ${remaining.toFixed(2)} €.`);
      return;
    }

    let path = null;

    try {
      const extension = selectedImage.name
        .split(".")
        .pop()
        .toLowerCase();

      const allowed = ["jpg", "jpeg", "png", "webp"];

      if (!allowed.includes(extension)) {
        throw new Error("Formato immagine non supportato.");
      }

      if (selectedImage.size > 10 * 1024 * 1024) {
        throw new Error("L'immagine supera il limite di 10 MB.");
      }

      path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase
        .storage
        .from("giocate")
        .upload(path, selectedImage, {
          contentType: selectedImage.type
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase
        .from("plays")
        .insert({
          user_id: session.user.id,
image_path: path,
description: description.trim() || null,
play_url: playUrl.trim() || null,
          odds: oddsValue,
          stake_percent: stakePercentValue,
          daily_budget_snapshot: budgetValue,
          stake_amount: Math.round(budgetValue * stakePercentValue) / 100
});

      if (insertError) {
        await supabase.storage.from("giocate").remove([path]);
        throw insertError;
      }
            const { data: authorProfile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", session.user.id)
        .maybeSingle();

      const tipsterName = authorProfile?.username || "Tipster";
      try {
        const { error: notificationError } =
          await supabase.functions.invoke("send-play-notification", {
            body: {
              title: `⚽ Nuova giocata di ${tipsterName}`,
              body: description.trim()
                ? description.trim()
                : "È stata pubblicata una nuova giocata!",
              url: "https://football-tipster-3f8h.vercel.app/"
            }
          });

        if (notificationError) {
          console.error("Errore invio notifiche:", notificationError);
        }
      } catch (notificationError) {
        console.error("Errore notifiche:", notificationError);
      }

      setSelectedImage(null);
      setDescription("");
      setPlayUrl("");
      setPlayOdds("");
      setPlayStakePercent("");
      e.target.reset();
      setMessage("Giocata pubblicata correttamente!");
      await loadPlays();

    } catch (error) {
      setMessage(
        error.message || "Errore durante la pubblicazione."
      );
    } finally {
      setPublishing(false);
    }
  }

  async function savePlayDescription(play) {
    if (!isAdmin) {
      setMessage("Operazione riservata all'amministratore.");
      return;
    }

    setSavingDescription(true);
    setMessage("");

    const { error } = await supabase
      .from("plays")
      .update({ description: descriptionDraft.trim() || null })
      .eq("id", play.id);

    if (error) {
      setMessage("Errore modifica descrizione: " + error.message);
    } else {
      setDescriptionEditPlayId(null);
      setDescriptionDraft("");
      setMessage("Descrizione modificata correttamente.");
      await loadPlays();
    }

    setSavingDescription(false);
  }

  async function updatePlay(play) {
    if (!isAdmin) {
      setMessage("Operazione riservata all'amministratore.");
      return;
    }
    if (!replacementImage) {
      setMessage("Seleziona lo screenshot finale dalla galleria.");
      return;
    }
    if (!["won", "lost", "void"].includes(replacementResult)) {
      setMessage("Seleziona un esito valido.");
      return;
    }

    setUpdatingPlay(true);
    setMessage("");
    let newPath = null;

    try {
      const extension = replacementImage.name.split(".").pop().toLowerCase();
      if (!["jpg", "jpeg", "png", "webp"].includes(extension)) {
        throw new Error("Formato immagine non supportato.");
      }
      if (replacementImage.size > 10 * 1024 * 1024) {
        throw new Error("L'immagine supera il limite di 10 MB.");
      }

      newPath = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("giocate")
        .upload(newPath, replacementImage, { contentType: replacementImage.type });
      if (uploadError) throw uploadError;

      const { error: updateError } = await supabase
        .from("plays")
        .update({
          original_image_path: play.original_image_path || play.image_path,
          image_path: newPath,
          result: replacementResult,
          screenshot_layout: screenshotLayout,
          update_comment: updateComment.trim() || null
        })
        .eq("id", play.id);
      if (updateError) throw updateError;

      const labels = { won: "Vinta 🟢", lost: "Persa 🔴", void: "Annullata ⚪" };
      try {
        const { data: authorProfile } = await supabase
          .from("profiles")
          .select("username")
          .eq("id", play.user_id)
          .maybeSingle();
        const tipsterName = authorProfile?.username || "Tipster";
        const { error: notificationError } = await supabase.functions.invoke(
          "send-play-notification",
          {
            body: {
              title: `⚽ Giocata aggiornata di ${tipsterName}`,
              body: `Esito finale: ${labels[replacementResult]}`,
              url: `https://football-tipster-3f8h.vercel.app/`
            }
          }
        );
        if (notificationError) console.error("Errore notifica aggiornamento:", notificationError);
      } catch (notificationError) {
        console.error("Errore notifica aggiornamento:", notificationError);
      }

      setEditingPlayId(null);
      setReplacementImage(null);
      setUpdateComment("");
      setMessage("Giocata aggiornata correttamente.");
      await loadPlays();
    } catch (error) {
      if (newPath) await supabase.storage.from("giocate").remove([newPath]);
      setMessage("Errore aggiornamento giocata: " + (error?.message || "Errore sconosciuto."));
    } finally {
      setUpdatingPlay(false);
    }
  }

  async function deletePlay(play) {
    if (!isAdmin) {
      setMessage("Non sei autorizzato.");
      return;
    }

    if (!window.confirm("Vuoi eliminare questa giocata definitivamente?")) {
      return;
    }

    try {
      setMessage("Eliminazione in corso...");

      const { error } = await supabase
        .from("plays")
        .delete()
        .eq("id", play.id);

      if (error) throw error;

      setPlays(current =>
        current.filter(item => item.id !== play.id)
      );

      const { error: imageError } = await supabase
        .storage
        .from("giocate")
        .remove([play.image_path]);

      if (imageError) {
        setMessage(
          "Giocata eliminata, ma immagine non rimossa: " +
          imageError.message
        );
      } else {
        setMessage("Giocata e immagine eliminate correttamente!");
      }

    } catch (error) {
      setMessage("Errore eliminazione: " + error.message);
    }
  }

  async function toggleHeart(play) {
    const userId = session?.user?.id;
    if (!userId) return;

    setPlays(current =>
      current.map(item =>
        item.id === play.id
          ? {
              ...item,
              liked: !item.liked,
              likeCount: item.likeCount + (item.liked ? -1 : 1)
            }
          : item
      )
    );

    let result;

    if (play.liked) {
      result = await supabase
        .from("play_likes")
        .delete()
        .eq("play_id", play.id)
        .eq("user_id", userId);
    } else {
      result = await supabase
        .from("play_likes")
        .insert({
          play_id: play.id,
          user_id: userId
        });
    }

    if (result.error) {
      setMessage("Errore nella reazione: " + result.error.message);
      await loadPlays();
    }
  }

  async function submitPlayComment(play) {
    const userId = session?.user?.id;
    const comment = (commentDrafts[play.id] || "").trim();
    if (!userId || !comment) return;

    const { error } = await supabase
      .from("play_comments")
      .insert({
        play_id: play.id,
        user_id: userId,
        comment
      });

    if (error) {
      setMessage("Errore pubblicazione commento: " + error.message);
      return;
    }

    setCommentDrafts(current => ({ ...current, [play.id]: "" }));
    await loadPlays();
  }

  async function enableNotifications() {
    if (!session?.user?.id) {
      setMessage("Devi accedere per attivare le notifiche.");
      return;
    }

    setNotificationLoading(true);
    setMessage("");

    try {
      if (!("Notification" in window)) {
        throw new Error("Il tuo browser non supporta le notifiche.");
      }

      if (!("serviceWorker" in navigator)) {
        throw new Error("Il browser non supporta i Service Worker.");
      }

      const supported = await isSupported();

      if (!supported) {
        throw new Error("Le notifiche non sono supportate su questo dispositivo.");
      }

      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        throw new Error("Non hai autorizzato le notifiche.");
      }

      const registration = await navigator.serviceWorker.register(
        "/sw.js"
      );

      const messaging = getMessaging(firebaseApp);

      const token = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
        serviceWorkerRegistration: registration
      });

      if (!token) {
        throw new Error("Non è stato possibile registrare il dispositivo.");
      }

      const { error } = await supabase
        .from("push_subscriptions")
        .upsert(
          {
            user_id: session.user.id,
            token,
            platform: "web",
            updated_at: new Date().toISOString()
          },
          { onConflict: "user_id,token" }
        );

      if (error) throw error;

      setNotificationsEnabled(true);
      setMessage("Notifiche attivate correttamente!");

    } catch (error) {
      setMessage(error.message || "Errore durante l'attivazione.");
    } finally {
      setNotificationLoading(false);
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) setMessage(error.message);
  }

  function navigateTo(tab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("it-IT", {
      dateStyle: "short",
      timeStyle: "short"
    });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Shield size={25} />
          </div>

          <div>
            <div className="brand-name">
              FOOTBALL <span>TIPSTER</span>
            </div>
            <div className="brand-sub">
              ANALISI • DATI • CALCIO
            </div>
          </div>
        </div>

        {session && (
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <button
              className="login-btn"
              style={{ padding: "7px 10px", fontSize: "12px", background: "#eaf8ef", border: "1px solid #b9e5c7", color: "#176b3a", borderRadius: "10px" }}
              onClick={enableNotifications}
              disabled={notificationLoading || notificationsEnabled}
            >
              <span style={{ fontSize: "20px", lineHeight: 1 }}>{notificationsEnabled ? "🔔" : "🔕"}</span>
              {notificationLoading
                ? "Attendi..."
                : notificationsEnabled
                  ? "Notifiche attive"
                  : "Attiva notifiche"}
            </button>

            <button className="login-btn" onClick={logout}>
              <LogOut size={16} /> Esci
            </button>
          </div>
        )}
      </header>

      {recoveryMode ? (
        <main className="auth-area auth-reference">
          <section className="auth-card auth-reference-card recovery-card">
            <h1>Nuova password</h1>
            <p>Scegli una nuova password per il tuo account.</p>
            <form onSubmit={updateRecoveredPassword}>
              <label>
                Nuova password
                <input type="password" value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Almeno 8 caratteri" minLength={8} required />
              </label>
              <button className="primary-btn auth-submit" disabled={loading}>
                {loading ? "Attendi..." : "Salva nuova password"}
              </button>
            </form>
            {message && <p className="auth-message">{message}</p>}
          </section>
        </main>
      ) : !session ? (
        <main className="auth-area auth-reference">
          <div className="auth-brand-row">
            <div className="auth-brand-lockup">
              <span className="auth-brand-ball" aria-hidden="true">⚽</span>
              <span className="auth-brand-divider"></span>
              <span className="auth-brand-wordmark">FOOTBALL<br /><em>TIPSTER</em></span>
            </div>
            <span className="auth-brand-pill">★ Analisi • Dati • Calcio</span>
          </div>

          <section className="auth-welcome">
            <h1>BENVENUTO IN<br /><em>FOOTBALL TIPSTER</em></h1>
            <p>Il calcio, analizzato con un altro approccio.</p>
            <span className="auth-welcome-line">Entra nella community dedicata agli<br className="desktop-break" /> appassionati di calcio.</span>
          </section>

          <section className="auth-card auth-reference-card">
            <div className="auth-card-heading">
              <span className="auth-handshake"><Handshake size={58} strokeWidth={2.2} /></span>
              <div className="auth-heading-copy">
                <h2>{mode === "register" ? "Crea il tuo account" : mode === "forgot" ? "Recupera l'accesso" : "Bentornato"}</h2>
                <p>{mode === "register"
                  ? "Registrati per entrare nella piattaforma."
                  : mode === "forgot"
                    ? "Inserisci la tua email per ricevere il link."
                    : "Accedi per consultare i contenuti riservati."}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {mode === "register" && (
                <label>
                  Data di nascita
                  <input type="date" value={birthDate}
                    onChange={e => setBirthDate(e.target.value)} required />
                </label>
              )}

              <label className="auth-field">
                <span className="auth-field-label"><Mail size={24} /> Email</span>
                <input type="email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="La tua email" required />
              </label>

              {mode !== "forgot" && (
                <label className="auth-field">
                  <span className="auth-field-label"><LockKeyhole size={24} /> Password</span>
                  <span className="auth-password-wrap">
                    <input type={showPassword ? "text" : "password"} value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Almeno 8 caratteri" minLength={8} required />
                    <button type="button" className="password-visibility"
                      aria-label={showPassword ? "Nascondi password" : "Mostra password"}
                      onClick={() => setShowPassword(value => !value)}>
                      {showPassword ? <EyeOff size={23} /> : <Eye size={23} />}
                    </button>
                  </span>
                </label>
              )}

              <button className="primary-btn auth-submit" disabled={loading}>
                {loading ? "Attendi..." : mode === "register" ? "Crea account" : mode === "forgot" ? "Invia link di recupero" : <><LogIn size={26} /> Accedi</>}
              </button>
            </form>

            {message && <p className="auth-message">{message}</p>}

            {mode === "login" && (
              <button type="button" className="forgot-password"
                onClick={() => { setMode("forgot"); setMessage(""); }}>
                Password dimenticata?
              </button>
            )}

            <div className="auth-or-divider"><span>oppure</span></div>
            <button type="button" className="switch-mode auth-create-account"
              onClick={() => {
                setMode(mode === "forgot" ? "login" : mode === "register" ? "login" : "register");
                setMessage("");
                setPassword("");
                setShowPassword(false);
              }}>
              {mode === "forgot"
                ? <><LogIn size={25} /> Torna all'accesso</>
                : mode === "register"
                  ? <>Hai già un account? Accedi</>
                  : <><UserRoundPlus size={27} /> Crea il tuo account</>}
            </button>
          </section>
        </main>
      ) : (
        <main>
          <section className="hero" id="home" style={{ display: activeTab === "home" ? "block" : "none" }}>
            <img
              className="hero-football-image"
              src="/file_00000000b56892108fbbbf186e8c501d.png"
              alt="Stadio di calcio"
            />

            <div className="hero-kicker">
              <span className="pulse"></span> AREA RISERVATA
            </div>

            <h1>
              Il calcio, letto
              <br />
              <em>con un altro</em> approccio.
            </h1>

            <p>Benvenuto su Football Tipster.</p>
          </section>

          {homeAnnouncement && (
            <div className="home-announcement" role="status" aria-label="Messaggio di benvenuto" style={{ overflow: "hidden", whiteSpace: "nowrap", margin: "14px 0 20px", padding: "12px 0", borderRadius: "12px", background: "#ffffff", border: "1px solid rgba(91, 220, 145, .45)" }}>
              <div style={{ display: "inline-block", minWidth: "100%", paddingLeft: "100%", animation: "homeAnnouncementScroll 36s linear infinite", color: "#173326", fontWeight: 900, fontSize: "16px", letterSpacing: ".4px" }}>
                {homeAnnouncement}
              </div>
              <style>{`@keyframes homeAnnouncementScroll { from { transform: translateX(0); } to { transform: translateX(-100%); } } @media (prefers-reduced-motion: reduce) { .home-announcement > div { animation: none !important; padding-left: 0 !important; text-align: center; } }`}</style>
            </div>
          )}


          <div style={{ display: activeTab === "home" ? "block" : "none", margin: "0 0 22px" }}>
            <style>{`
              @keyframes registerPulse {
                0%, 100% { box-shadow: 0 0 0 0 rgba(210, 20, 35, .22), 0 5px 18px rgba(0, 0, 0, .22); }
                50% { box-shadow: 0 0 0 6px rgba(210, 20, 35, 0), 0 5px 24px rgba(190, 0, 20, .22); }
              }
              @keyframes registerShine {
                0% { transform: translateX(-140%) skewX(-20deg); }
                55%, 100% { transform: translateX(220%) skewX(-20deg); }
              }
              @keyframes registerSideFloat {
                0%, 100% { transform: translateY(0) rotate(-7deg) scale(1); }
                50% { transform: translateY(-4px) rotate(7deg) scale(1.12); }
              }
              .register-side-emoji {
                display: inline-block;
                font-size: 25px;
                line-height: 1;
                animation: registerSideFloat 1.8s ease-in-out infinite;
                filter: drop-shadow(0 2px 3px rgba(0,0,0,.14));
              }
              .register-side-emoji:last-child { animation-delay: .35s; }
              .register-cta {
                position: relative;
                overflow: hidden;
                display: block;
                text-align: center;
                margin-top: 10px;
                padding: 14px 16px;
                border: 1px solid rgba(190, 0, 20, .45);
                border-radius: 14px;
                background: linear-gradient(110deg, #ffffff, #fffafa 52%, #ffffff);
                color: #c8102e;
                font-weight: 900;
                font-size: 16px;
                letter-spacing: .9px;
                text-decoration: none;
                animation: registerPulse 2.4s ease-in-out infinite;
                transition: transform .2s ease, filter .2s ease;
              }
              .register-cta::after {
                content: "";
                position: absolute;
                top: -30%;
                left: 0;
                width: 35%;
                height: 160%;
                background: linear-gradient(90deg, transparent, rgba(200,16,46,.13), transparent);
                animation: registerShine 3.2s ease-in-out infinite;
                pointer-events: none;
              }
              .register-cta:active { transform: scale(.98); filter: brightness(1.12); }
              @media (prefers-reduced-motion: reduce) {
                .register-cta, .register-cta::after, .register-side-emoji { animation: none; }
              }
            `}</style>
            <a
              href="https://sportium.it/fwlink/account-registration?father=gkp2bet23"
              target="_blank"
              rel="noopener noreferrer"
              className="register-cta"
            >
              <span style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: "clamp(12px, 5vw, 28px)", lineHeight: 1.15 }}>
                <span className="register-side-emoji" aria-hidden="true">🎁</span>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px" }}>
                  <span style={{ fontSize: "20px", fontWeight: 950, letterSpacing: "1.1px" }}>REGISTRATI</span>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "12px", fontWeight: 800, letterSpacing: "1px" }}>
                    <svg viewBox="0 0 52 34" width="22" height="15" aria-hidden="true" style={{ flexShrink: 0 }}>
                      <path d="M49 2 12 13c-5 1-7 4-4 7l7 4c2 1 1 3-2 4L2 32l34-10c5-2 6-5 2-7l-7-3c-2-1-1-3 2-4z" fill="currentColor" />
                    </svg>
                    <span>SPORTIUM</span>
                  </span>
                </span>
                <span className="register-side-emoji" aria-hidden="true">⚽</span>
              </span>
            </a>
          </div>

          <section className="section" id="tipster-directory" style={{ display: activeTab === "tipster" ? "block" : "none" }}>
            <div className="section-heading">
              <div>
                <div className="eyebrow">PROFILI ATTIVI</div>
                <h2>I nostri tipster</h2>
              </div>
            </div>
            <div className="tipster-directory">
              {approvedTipsters.length === 0 ? (
                <article className="feature-card">
                  <p>Non ci sono ancora tipster approvati.</p>
                </article>
              ) : (
                approvedTipsters.map(tipster => (
                  <article className="feature-card tipster-profile-card" key={tipster.id}>
                    <img
                      src={
                        tipster.username === "P2BET23"
                          ? "/file_0000000038949210b6b2ffb1eecf4da0.webp"
                          : tipster.username === "Bomber Card"
                            ? "/IMG-20261225-WA0050.jpg"
                            : ""
                      }
                      alt={tipster.username || "Foto tipster"}
                      className="tipster-avatar"
                      style={{
                        width: "80px",
                        height: "80px",
                        minWidth: "80px",
                        borderRadius: "50%",
                        objectFit: "cover"
                      }}
                    />
                    <div>
                      <strong>{tipster.username || "Tipster"}</strong>
                      <p>{tipster.specialty || "Tipster Football Tipster"}</p>
                      <span>{plays.filter(play => play.user_id === tipster.id).length} giocate pubblicate</span>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="section" id="plays" style={{ display: activeTab === "home" ? "block" : "none" }}>
            <div className="section-heading">
              <div>
                <div className="eyebrow">AREA RISERVATA</div>
                <h2>Le giocate.</h2>
              </div>

              <button
                className="login-btn"
                onClick={loadPlays}
              >
                <RefreshCw size={15} /> Aggiorna
              </button>
            </div>

            {isExpert && (
              <form
                className="auth-card"
                onSubmit={publishPlay}
              >
                <h2>
                  <Upload size={20} /> Pubblica giocata
                </h2>

                <label>
                  Quota (es. 1.85)
                  <input type="number" min="1.01" step="0.01" value={playOdds} onChange={e => setPlayOdds(e.target.value)} required placeholder="1.85" />
                </label>
                <label>
                  Stake (% del tuo budget giornaliero)
                  <input type="number" min="0.01" max="100" step="0.01" value={playStakePercent} onChange={e => setPlayStakePercent(e.target.value)} required placeholder="es. 20" />
                </label>
                <label>
                  Screenshot della giocata
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={e =>
                      setSelectedImage(e.target.files?.[0] || null)
                    }
                    required
                  />
                </label>

                {selectedImage && <p>{selectedImage.name}</p>}

                <label>
                  Descrizione (facoltativa)
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Scrivi un commento sulla giocata..."
                  />
                </label>
                <label>
  Link della giocata (facoltativo)
  <input
    type="url"
    value={playUrl}
    onChange={e => setPlayUrl(e.target.value)}
    placeholder="Incolla il link Sportium"
  />
</label>

                <button
                  className="primary-btn publish-play-btn"
                  disabled={publishing}
                >
                  {publishing ? "Pubblicazione..." : "Pubblica"}
                </button>
              </form>
            )}

            {message && (
              <p className="auth-message">{message}</p>
            )}

            <div className="plays-list">
              {plays.length === 0 && (
                <p>Non ci sono ancora giocate pubblicate.</p>
              )}

              {plays.map(play => (
                <article
                  className="feature-card play-view-card"
                  data-play-id={play.id}
                  key={play.id}
                >
                  <div style={{
  display: "flex",
  alignItems: "center",
  gap: "10px",
  marginBottom: "12px"
}}>
  <img
    src={
      play.author?.username === "P2BET23"
        ? "/file_0000000038949210b6b2ffb1eecf4da0.webp"
        : play.author?.username === "Bomber Card"
        ? "/IMG-20261225-WA0050.jpg"
        : ""
    }
    alt=""
    style={{
      width: "44px",
      height: "44px",
      borderRadius: "50%",
      objectFit: "cover"
    }}
  />
  <strong>{play.author?.username || "Tipster"}</strong>
</div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: play.screenshot_layout === "side"
                        ? "repeat(2, minmax(0, 1fr))"
                        : "1fr",
                      gap: "10px",
                      alignItems: "start"
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      {play.originalImageUrl || play.imageUrl ? (
                        <a
                          href={play.originalImageUrl || play.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ display: "block", cursor: "zoom-in" }}
                        >
                          <img
                            src={play.originalImageUrl || play.imageUrl}
                            alt="Screenshot originale della giocata - tocca per aprire"
                            style={{
                              width: "100%",
                              borderRadius: "12px",
                              objectFit: "contain"
                            }}
                          />
                        </a>
                      ) : (
                        <p>Immagine non disponibile.</p>
                      )}
                    </div>
                    {play.originalImageUrl && (
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: "block", marginBottom: "6px", fontSize: "13px" }}>
                          Screenshot aggiornato
                        </strong>
                        {play.imageUrl ? (
                          <a
                            href={play.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: "block", cursor: "zoom-in" }}
                          >
                            <img
                              src={play.imageUrl}
                              alt="Screenshot aggiornato della giocata - tocca per aprire"
                              style={{
                                width: "100%",
                                borderRadius: "12px",
                                objectFit: "contain"
                              }}
                            />
                          </a>
                        ) : (
                          <p>Immagine non disponibile.</p>
                        )}
                      </div>
                    )}
                  </div>

                  <p>
                    Pubblicata il {formatDate(play.created_at)}
                  </p>

                  {play.description && (
  <p className="play-description">
    {play.description}
  </p>
)}
                  {isAdmin && (
                    <div style={{ marginTop: "8px" }}>
                      {descriptionEditPlayId === play.id ? (
                        <div>
                          <textarea
                            value={descriptionDraft}
                            onChange={event => setDescriptionDraft(event.target.value)}
                            placeholder="Modifica descrizione..."
                            rows={3}
                            maxLength={2000}
                            style={{ width: "100%", boxSizing: "border-box", resize: "vertical" }}
                          />
                          <button
                            className="primary-btn"
                            onClick={() => savePlayDescription(play)}
                            disabled={savingDescription}
                            style={{ marginTop: "8px" }}
                          >
                            {savingDescription ? "Salvataggio..." : "SALVA DESCRIZIONE"}
                          </button>
                          <button
                            className="login-btn"
                            onClick={() => { setDescriptionEditPlayId(null); setDescriptionDraft(""); }}
                            disabled={savingDescription}
                            style={{ marginTop: "8px", marginLeft: "8px" }}
                          >
                            Annulla
                          </button>
                        </div>
                      ) : (
                        <button
                          className="login-btn"
                          onClick={() => {
                            setDescriptionEditPlayId(play.id);
                            setDescriptionDraft(play.description || "");
                          }}
                        >
                          MODIFICA DESCRIZIONE
                        </button>
                      )}
                    </div>
                  )}

                  <div className="feature-card" style={{ marginTop: "12px", marginBottom: "12px" }}>
                    {play.comments?.length > 0 && (
                      <div style={{ display: "grid", gap: "10px", marginBottom: "12px" }}>
                        {play.comments.map(comment => (
                          <div key={comment.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.12)", paddingBottom: "8px" }}>
                            <strong style={{ fontSize: "13px" }}>
                              {comment.author?.username || "Utente"}
                            </strong>
                            <p style={{ margin: "4px 0", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                              {comment.comment}
                            </p>
                            <small style={{ opacity: 0.7 }}>{formatDate(comment.created_at)}</small>
                          </div>
                        ))}
                      </div>
                    )}
                    <textarea
                      value={commentDrafts[play.id] || ""}
                      onChange={event => setCommentDrafts(current => ({ ...current, [play.id]: event.target.value }))}
                      placeholder="Scrivi qui..."
                      maxLength={1000}
                      rows={2}
                      style={{ width: "100%", boxSizing: "border-box", resize: "vertical" }}
                    />
                    <button
                      className="login-btn"
                      onClick={() => submitPlayComment(play)}
                      disabled={!(commentDrafts[play.id] || "").trim()}
                      style={{ marginTop: "8px" }}
                    >
                      Invia
                    </button>
                  </div>

                  <p>
                    Esito:{" "}
                    <strong style={{
                      color: play.result === "won" ? "#16C784" : play.result === "lost" ? "#F04444" : play.result === "void" ? "#A1A1AA" : "#F5B942",
                      fontWeight: 800,
                      textTransform: "uppercase"
                    }}>
                      {play.result === "pending" ? "In attesa" : play.result === "won" ? "Vinta" : play.result === "lost" ? "Persa" : "Annullata"}
                    </strong>
                  </p>

                  {play.update_comment && (
                    <p className="play-update-comment" style={{ marginTop: "10px", whiteSpace: "pre-wrap", color: "#FFFFFF" }}>
                      {play.update_comment}
                    </p>
                  )}

                  <button
                    className="login-btn"
                    onClick={() => toggleHeart(play)}
                  >
                    <Heart
                      size={19}
                      fill={play.likeCount > 0 ? "#F04444" : "none"}
                      color={play.likeCount > 0 ? "#F04444" : "currentColor"}
                    />
                    {play.likeCount}
                  </button>

                  {isAdmin && (
                    <div style={{ marginTop: "12px" }}>
                      {editingPlayId === play.id ? (
                        <div className="feature-card" style={{ marginTop: "10px" }}>
                          <label>
                            Nuovo screenshot finale
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={e => setReplacementImage(e.target.files?.[0] || null)}
                            />
                          </label>
                          <label style={{ display: "block", marginTop: "10px" }}>
                            Disposizione screenshot
                            <select
                              value={screenshotLayout}
                              onChange={e => setScreenshotLayout(e.target.value)}
                            >
                              <option value="below">Uno sotto l\'altro</option>
                              <option value="side">Affiancati</option>
                            </select>
                          </label>
                          <label style={{ display: "block", marginTop: "10px" }}>
                            Esito finale
                            <select
                              value={replacementResult}
                              onChange={e => setReplacementResult(e.target.value)}
                            >
                              <option value="won">Vinta</option>
                              <option value="lost">Persa</option>
                              <option value="void">Annullata</option>
                            </select>
                          </label>
                          <label style={{ display: "block", marginTop: "10px" }}>
                            Commento aggiornamento (facoltativo)
                            <textarea
                              value={updateComment}
                              onChange={e => setUpdateComment(e.target.value)}
                              placeholder="Scrivi un aggiornamento sulla giocata..."
                              rows={3}
                              maxLength={500}
                              style={{ width: "100%", marginTop: "6px", resize: "vertical" }}
                            />
                          </label>
                          <button
                            className="primary-btn"
                            onClick={() => updatePlay(play)}
                            disabled={updatingPlay || !replacementImage}
                            style={{ marginTop: "12px" }}
                          >
                            {updatingPlay ? "Aggiornamento..." : "CONFERMA AGGIORNAMENTO"}
                          </button>
                          <button
                            className="login-btn"
                            onClick={() => { setEditingPlayId(null); setReplacementImage(null); setUpdateComment(""); setScreenshotLayout("below"); }}
                            disabled={updatingPlay}
                            style={{ marginTop: "8px" }}
                          >
                            Annulla
                          </button>
                        </div>
                      ) : (
                        <button
                          className="login-btn"
                          onClick={() => {
                            setEditingPlayId(play.id);
                            setReplacementImage(null);
                            setUpdateComment("");
                            setScreenshotLayout(play.screenshot_layout || "below");
                            setReplacementResult(play.result === "pending" ? "won" : play.result);
                          }}
                          style={{ display: "block", marginTop: "12px" }}
                        >
                          AGGIORNA GIOCATA
                        </button>
                      )}
                    </div>
                  )}
          {isAdmin && (
                    <button
                      className="login-btn"
                      onClick={() => deletePlay(play)}
                      style={{
                        marginTop: "12px",
                        background: "#b42318",
                        color: "#ffffff",
                        border: "none",
                        display: "block"
                      }}
                    >
                      ELIMINA GIOCATA
                    </button>
                  )}
                  {play.play_url && (
  <a
    href={play.play_url}
    target="_blank"
    rel="noopener noreferrer"
    className="primary-btn"
    style={{ display: "block", textAlign: "center", marginTop: "12px" }}
  >
    VEDI GIOCATA
  </a>
)}


                  <div style={{ display: "block", margin: "12px 0 0" }}>
                              <style>{`
                                @keyframes registerPulse {
                                  0%, 100% { box-shadow: 0 0 0 0 rgba(210, 20, 35, .22), 0 5px 18px rgba(0, 0, 0, .22); }
                                  50% { box-shadow: 0 0 0 6px rgba(210, 20, 35, 0), 0 5px 24px rgba(190, 0, 20, .22); }
                                }
                                @keyframes registerShine {
                                  0% { transform: translateX(-140%) skewX(-20deg); }
                                  55%, 100% { transform: translateX(220%) skewX(-20deg); }
                                }
                                @keyframes registerSideFloat {
                                  0%, 100% { transform: translateY(0) rotate(-7deg) scale(1); }
                                  50% { transform: translateY(-4px) rotate(7deg) scale(1.12); }
                                }
                                .register-side-emoji {
                                  display: inline-block;
                                  font-size: 25px;
                                  line-height: 1;
                                  animation: registerSideFloat 1.8s ease-in-out infinite;
                                  filter: drop-shadow(0 2px 3px rgba(0,0,0,.14));
                                }
                                .register-side-emoji:last-child { animation-delay: .35s; }
                                .register-cta {
                                  position: relative;
                                  overflow: hidden;
                                  display: block;
                                  text-align: center;
                                  margin-top: 10px;
                                  padding: 14px 16px;
                                  border: 1px solid rgba(190, 0, 20, .45);
                                  border-radius: 14px;
                                  background: linear-gradient(110deg, #ffffff, #fffafa 52%, #ffffff);
                                  color: #c8102e;
                                  font-weight: 900;
                                  font-size: 16px;
                                  letter-spacing: .9px;
                                  text-decoration: none;
                                  animation: registerPulse 2.4s ease-in-out infinite;
                                  transition: transform .2s ease, filter .2s ease;
                                }
                                .register-cta::after {
                                  content: "";
                                  position: absolute;
                                  top: -30%;
                                  left: 0;
                                  width: 35%;
                                  height: 160%;
                                  background: linear-gradient(90deg, transparent, rgba(200,16,46,.13), transparent);
                                  animation: registerShine 3.2s ease-in-out infinite;
                                  pointer-events: none;
                                }
                                .register-cta:active { transform: scale(.98); filter: brightness(1.12); }
                                @media (prefers-reduced-motion: reduce) {
                                  .register-cta, .register-cta::after, .register-side-emoji { animation: none; }
                                }
                              `}</style>
                              <a
                                href="https://sportium.it/fwlink/account-registration?father=gkp2bet23"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="register-cta"
                              >
                                <span style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: "clamp(12px, 5vw, 28px)", lineHeight: 1.15 }}>
                                  <span className="register-side-emoji" aria-hidden="true">🎁</span>
                                  <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "3px" }}>
                                    <span style={{ fontSize: "20px", fontWeight: 950, letterSpacing: "1.1px" }}>REGISTRATI</span>
                                    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "6px", fontSize: "12px", fontWeight: 800, letterSpacing: "1px" }}>
                                      <svg viewBox="0 0 52 34" width="22" height="15" aria-hidden="true" style={{ flexShrink: 0 }}>
                                        <path d="M49 2 12 13c-5 1-7 4-4 7l7 4c2 1 1 3-2 4L2 32l34-10c5-2 6-5 2-7l-7-3c-2-1-1-3 2-4z" fill="currentColor" />
                                      </svg>
                                      <span>SPORTIUM</span>
                                    </span>
                                  </span>
                                  <span className="register-side-emoji" aria-hidden="true">⚽</span>
                                </span>
                              </a>
                            </div>
                  <div className="play-views-count" aria-label={`${play.viewCount || 0} visualizzazioni`}>
                    <Eye size={14} />
                    <span>{play.viewCount || 0}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="section" id="community-hub" style={{ display: activeTab === "community" ? "block" : "none" }}>
            <div className="section-heading">
              <div>
                <div className="eyebrow">LA NOSTRA COMMUNITY</div>
                <h2>Community</h2>
              </div>
              <UsersRound size={25} />
            </div>

            <div className="section-heading">
              <div>
                <h3>Tipster approvati</h3>
                <p>Puoi seguire soltanto i tipster approvati dall'amministratore.</p>
              </div>
              <button className="login-btn" onClick={loadCommunityData} disabled={loadingTipsters}>
                <RefreshCw size={15} /> Aggiorna
              </button>
            </div>

            {loadingTipsters ? (
              <p>Caricamento tipster...</p>
            ) : approvedTipsters.length === 0 ? (
              <article className="feature-card">
                <p>Non ci sono ancora tipster approvati disponibili.</p>
              </article>
            ) : (
              <div className="tipster-directory">
                {approvedTipsters.map(tipster => (
                  <article className="feature-card tipster-profile-card" key={tipster.id}>
                    <img
                      src={
                        tipster.username === "P2BET23"
                          ? "/file_0000000038949210b6b2ffb1eecf4da0.webp"
                          : tipster.username === "Bomber Card"
                            ? "/IMG-20261225-WA0050.jpg"
                            : ""
                      }
                      alt={tipster.username || "Foto tipster"}
                      className="tipster-avatar"
                      style={{
                        width: "80px",
                        height: "80px",
                        minWidth: "80px",
                        borderRadius: "50%",
                        objectFit: "cover"
                      }}
                    />
                    <div>
                      <strong>{tipster.username || "Tipster"}</strong>
                      <p>{tipster.specialty || "Tipster Football Tipster"}</p>
                      {tipster.bio && <p>{tipster.bio}</p>}
                      <span>{followCounts[tipster.id] || 0} follower</span>
                      {(() => {
                        const stats = getTipsterStats(tipster.id);
                        return (
                          <div style={{ marginTop: "12px", padding: "12px", borderRadius: "10px", background: "rgba(255,255,255,0.06)" }}>
                            <strong>Statistiche tipster</strong>
                            <p style={{ margin: "6px 0" }}>Giocate tracciate: {stats.total.won + stats.total.lost + stats.total.voided} · Vinte: {stats.total.won} · Perse: {stats.total.lost} · Annullate: {stats.total.voided}</p>
                            <p style={{ margin: "6px 0" }}>Profitto/perdita: <strong style={{ color: stats.total.profit >= 0 ? "#16C784" : "#F04444" }}>{stats.total.profit.toFixed(2)} €</strong></p>
                            <p style={{ margin: "6px 0" }}>ROI: {stats.total.roi.toFixed(2)}% · Successo: {stats.total.success.toFixed(2)}%</p>
                            <p style={{ margin: "6px 0" }}>Stake medio: {stats.total.won + stats.total.lost > 0 ? (stats.total.staked / (stats.total.won + stats.total.lost)).toFixed(2) : "0.00"} €</p>
                            <strong style={{ display: "block", marginTop: "10px" }}>Andamento mensile</strong>
                            {stats.monthly.length === 0 ? <p>Nessuna giocata con quota e stake registrati.</p> : stats.monthly.map(item => (
                              <p key={item.month} style={{ margin: "5px 0" }}>
                                {item.month}: {item.won}W / {item.lost}P / {item.voided}A · {item.profit >= 0 ? "+" : ""}{item.profit.toFixed(2)} € · ROI {item.roi.toFixed(2)}%
                              </p>
                            ))}
                            <small style={{ opacity: 0.75 }}>Statistiche basate sui dati di stake e quota registrati per ogni giocata. Le giocate precedenti prive di questi dati non sono incluse.</small>
                          </div>
                        );
                      })()}
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" }}>
                        {tipster.id !== session?.user?.id && (
                          <button className="primary-btn" onClick={() => toggleTipsterFollow(tipster.id)}>
                            {followedTipsterIds.includes(tipster.id) ? "Segui già · Smetti di seguire" : "Segui"}
                          </button>
                        )}
                        <button className="login-btn" onClick={() => toggleFollowerList(tipster.id)}>
                          {followerLists[tipster.id] ? "Nascondi follower" : "Vedi follower"}
                        </button>
                      </div>
                      {followerLists[tipster.id] && (
                        <div style={{ marginTop: "10px" }}>
                          <strong>Follower</strong>
                          {followerLists[tipster.id].length === 0 ? (
                            <p>Ancora nessun follower.</p>
                          ) : (
                            followerLists[tipster.id].map(follower => (
                              <p key={follower.id}>{follower.username || "Utente"}</p>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="section-heading" style={{ marginTop: "24px" }}>
              <h3>I tipster che segui</h3>
            </div>
            {approvedTipsters.filter(tipster => followedTipsterIds.includes(tipster.id)).length === 0 ? (
              <article className="feature-card">
                <p>Non stai ancora seguendo nessun tipster.</p>
              </article>
            ) : (
              approvedTipsters.filter(tipster => followedTipsterIds.includes(tipster.id)).map(tipster => (
                <article className="feature-card" key={tipster.id}>
                  <strong>{tipster.username || "Tipster"}</strong>
                  <p>{followCounts[tipster.id] || 0} follower</p>
                  <button className="login-btn" onClick={() => toggleTipsterFollow(tipster.id)}>Smetti di seguire</button>
                </article>
              ))
            )}
          </section>

          <section className="section" id="profile-details" style={{ display: activeTab === "profile" ? "block" : "none" }}>
            <div className="section-heading">
              <div>
                <div className="eyebrow">IL TUO ACCOUNT</div>
                <h2>Profilo</h2>
              </div>
              <UserRound size={25} />
            </div>
            <article className="feature-card" style={{ marginBottom: "12px" }}>
              <h3>Budget giornaliero personale</h3>
              <p>Imposta il budget che usi per calcolare lo stake delle tue giocate. È personale e non viene imposto agli altri tipster.</p>
              <label>
                Il tuo budget giornaliero (€)
                <input type="number" min="0.01" step="0.01" value={dailyBudget} onChange={e => setDailyBudget(e.target.value)} placeholder="Es. 10 oppure 20" />
              </label>
              <button className="primary-btn" style={{ marginTop: "10px" }} disabled={savingBudget || !dailyBudget || Number(dailyBudget) <= 0} onClick={saveDailyBudget}>
                {savingBudget ? "Salvataggio..." : "SALVA BUDGET"}
              </button>
            </article>
            <article className="feature-card profile-card">
              <p><strong>Email</strong><span>{session?.user?.email || "—"}</span></p>
              <p><strong>Ruolo</strong><span>{isAdmin ? "Amministratore" : isExpert ? "Tipster approvato" : "Utente"}</span></p>
              <p><strong>Notifiche</strong><span>{notificationsEnabled ? "Attive su questo dispositivo" : "Non attive"}</span></p>
              <button className="login-btn" style={{ padding: "7px 10px", fontSize: "12px", background: "#eaf8ef", border: "1px solid #b9e5c7", color: "#176b3a", borderRadius: "10px" }} onClick={enableNotifications} disabled={notificationLoading || notificationsEnabled}>
                <span style={{ fontSize: "20px", lineHeight: 1 }}>{notificationsEnabled ? "🔔" : "🔕"}</span> {notificationsEnabled ? "Notifiche attive" : "Attiva notifiche"}
              </button>
            </article>
          </section>

          {isAdmin && (
            <section className="section" id="admin-panel" style={{ display: activeTab === "profile" ? "block" : "none" }}>
              <div className="section-heading">
                <div>
                  <div className="eyebrow">
                    SOLO AMMINISTRATORE
                  </div>
                  <h2>Gestione piattaforma</h2>
                </div>

                <Shield size={25} />
              </div>

              <article className="feature-card" style={{ marginBottom: "18px" }}>
                <h3>📢 Messaggio striscione Home</h3>
                <textarea
                  value={announcementDraft}
                  onChange={e => setAnnouncementDraft(e.target.value)}
                  rows={2}
                  maxLength={500}
                  placeholder="Scrivi il messaggio da mostrare nella Home"
                  style={{ width: "100%", margin: "10px 0", padding: "12px", borderRadius: "10px", boxSizing: "border-box" }}
                />
                <button className="primary-btn" onClick={saveHomeAnnouncement} disabled={savingAnnouncement || !announcementDraft.trim()}>
                  {savingAnnouncement ? "Salvataggio..." : "Salva messaggio"}
                </button>
              </article>

              <article className="feature-card" style={{ marginBottom: "12px" }}>
                <h3>👥 Utenti registrati</h3>
                <p style={{ fontSize: "28px", fontWeight: "700", margin: "8px 0 0" }}>{users.length}</p>
                <button className="login-btn" onClick={loadUsers} style={{ marginTop: "10px" }}>
                  <RefreshCw size={15} /> Aggiorna conteggio
                </button>
              </article>

              <button
                className="primary-btn"
                onClick={() => {
                  setShowUsers(!showUsers);
                  if (!showUsers) loadUsers();
                }}
              >
                <Users size={18} />
                {showUsers
                  ? "Nascondi utenti"
                  : "Utenti registrati"}
              </button>

              {showUsers && (
                <div className="plays-list">
                  <h3>Elenco utenti ({users.length})</h3>

                  {users.map(user => (
                    <article
                      className="feature-card"
                      key={user.id}
                    >
                      <p>
                        <strong>Email:</strong> {user.email}
                      </p>
                      <p>
                        <strong>Registrazione:</strong>{" "}
                        {formatDate(user.registered_at)}
                      </p>
                      <p>
                        <strong>Ruolo:</strong> {user.account_role}
                      </p>
                      <p>
                        <strong>Esperto approvato:</strong>{" "}
                        {user.expert_approved ? "Sì" : "No"}
                      </p>
                      {user.id !== session?.user?.id && user.account_role !== "admin" && (
                        <button
                          className="delete-user-btn"
                          onClick={() => deleteUserAccount(user)}
                          disabled={deletingUserId !== null}
                        >
                          {deletingUserId === user.id ? "Eliminazione..." : "Elimina account"}
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}

              <div style={{ marginTop: "25px" }}>
                <button
                  className="primary-btn"
                  onClick={() => {
                    setShowRequests(!showRequests);
                    if (!showRequests) loadTipsterRequests();
                  }}
                >
                  <Users size={18} />
                  {showRequests
                    ? "Nascondi candidature"
                    : "Candidature tipster"}
                </button>

                {showRequests && (
                  <div className="plays-list">
                    <h3>
                      Candidature (
                      {
                        tipsterRequests.filter(
                          request => request.status === "pending"
                        ).length
                      }{" "}
                      in attesa)
                    </h3>

                    {tipsterRequests.filter(
                      request => request.status === "pending"
                    ).length === 0 && (
                      <p>
                        Non ci sono candidature in attesa.
                      </p>
                    )}

                    {tipsterRequests
                      .filter(
                        request => request.status === "pending"
                      )
                      .map(request => {
                        const applicant = users.find(
                          user => user.id === request.user_id
                        );

                        return (
                          <article
                            className="feature-card"
                            key={request.id}
                          >
                            <p>
                              <strong>Email:</strong>{" "}
                              {applicant?.email || request.user_id}
                            </p>

                            <p>
                              <strong>Data candidatura:</strong>{" "}
                              {formatDate(request.created_at)}
                            </p>

                            <button
                              className="primary-btn"
                              onClick={() =>
                                reviewTipsterRequest(request, true)
                              }
                            >
                              Approva
                            </button>

                            <button
                              className="login-btn"
                              onClick={() =>
                                reviewTipsterRequest(request, false)
                              }
                              style={{ marginLeft: "8px" }}
                            >
                              Rifiuta
                            </button>
                          </article>
                        );
                      })}
                  </div>
                )}
              </div>
            </section>
          )}
        </main>
      )}

      <footer className="site-footer">
        {session && (
                    <div className="tipster-invitation">
                      <div className="eyebrow">COLLABORA CON NOI</div>
            
                      <h2>
                        HAI QUALCOSA DA
                        <br />
                        <em>CONDIVIDERE?</em>
                      </h2>
            
                      <p>
                        Hai esperienza nel mondo del calcio e vuoi
                        condividere le tue analisi con la nostra community?
                      </p>
            
                      <div className="tipster-benefits">
                        <div>✓ Pubblica le tue analisi e giocate</div>
                        <div>✓ Fai conoscere il tuo metodo</div>
                        <div>✓ Entra nella community Football Tipster</div>
                      </div>
            
                      {session ? (
                        <button
                          type="button"
                          className="tipster-cta"
                          onClick={applyAsTipster}
                          disabled={
                            isExpert ||
                            myTipsterRequest?.status === "pending"
                          }
                          style={{
                            border: "none",
                            cursor:
                              isExpert ||
                              myTipsterRequest?.status === "pending"
                                ? "default"
                                : "pointer",
                            font: "inherit"
                          }}
                        >
                          {isExpert
                            ? "SEI GIÀ UN TIPSTER"
                            : myTipsterRequest?.status === "pending"
                              ? "CANDIDATURA IN ATTESA"
                              : "DIVENTA UN NOSTRO TIPSTER"}
                        </button>
                      ) : (
                        <div className="tipster-cta">
                          ACCEDI PER CANDIDARTI
                        </div>
                      )}
            
                      {session &&
                        myTipsterRequest?.status === "pending" && (
                          <p>
                            La tua candidatura è stata inviata ed è in attesa
                            di approvazione.
                          </p>
                        )}
            
                      {session &&
                        myTipsterRequest?.status === "rejected" && (
                          <p>
                            La candidatura precedente non è stata approvata.
                            Puoi inviarne una nuova.
                          </p>
                        )}
            
                      <small>
                        Le candidature sono valutate e approvate
                        direttamente dall'amministratore.
                      </small>
                    </div>
        )}
        <div className="footer-brand">
            FOOTBALL <span>TIPSTER</span>
          </div>
  
          <div>
            Una piattaforma dedicata all'analisi calcistica.
          </div>
  
          <small>
            Accesso riservato ai maggiorenni. Contenuti informativi.
          </small>
        </footer>

      {session && (
        <nav className="bottom-nav" aria-label="Navigazione principale">
          <button className={activeTab === "home" ? "active" : ""} onClick={() => navigateTo("home")}>
            <Home size={20} /><span>Home</span>
          </button>
          <button className={activeTab === "tipster" ? "active" : ""} onClick={() => navigateTo("tipster")}>
            <Trophy size={20} /><span>Tipster</span>
          </button>
          <button className={activeTab === "community" ? "active" : ""} onClick={() => navigateTo("community")}>
            <UsersRound size={20} /><span>Community</span>
          </button>
          <button className={activeTab === "profile" ? "active" : ""} onClick={() => navigateTo("profile")}>
            <UserRound size={20} /><span>Profilo</span>
          </button>
        </nav>
      )}
    </div>
  );
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => console.log("PWA attivata"))
      .catch((error) =>
        console.error("Errore PWA:", error)
      );
  });
}

createRoot(document.getElementById("root")).render(<App />);
