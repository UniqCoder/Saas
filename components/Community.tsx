"use client";
import { FREE_BETA } from "@/lib/release";
import { useEffect, useState } from "react";
import { downloadCard, renderComparison } from "@/lib/card";
import { newReceipt } from "@/lib/purchases";
import { brainRotScore, decodeShare, fromShare } from "@/lib/roastEngine";
import { post, track } from "@/lib/clientApi";

type Board = { kind: "friends"; code: string } | { kind: "college" | "city"; place: string };
type Entry = { id: string; score: number };

function scoreFrom(value: string) {
  try {
    const url = new URL(value);
    if (url.pathname.replace(/\/$/, "") !== "/r") return null;
    const data = decodeShare(url.hash.slice(1));
    const roast = data && fromShare(data);
    return roast ? brainRotScore(roast.parsed) : null;
  } catch {
    return null;
  }
}

export function Community() {
  const [mine, setMine] = useState("");
  const [friend, setFriend] = useState("");
  const [kind, setKind] = useState<Board["kind"]>("friends");
  const [place, setPlace] = useState("");
  const [code, setCode] = useState("");
  const [entries, setEntries] = useState<Entry[]>();
  const [me, setMe] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const myScore = scoreFrom(mine), theirScore = scoreFrom(friend);

  useEffect(() => {
    const params = new URLSearchParams(location.hash.slice(1));
    setMine(params.get("roast") || "");
    setCode(params.get("group") || "");
  }, []);

  const board: Board = kind === "friends" ? { kind, code: code.trim() } : { kind, place };
  const ready = kind === "friends" ? /^[a-f0-9]{16}$/.test(code.trim()) : place.trim().length >= 2;

  async function action(work: () => Promise<void>) {
    setBusy(true);
    setStatus("");
    try { await work(); }
    catch (e) { setStatus((e as Error).message); }
    finally { setBusy(false); }
  }

  async function readBoard(active: Board) {
    setEntries((await post<{ entries: Entry[] }>("leaderboard", active)).entries);
  }

  async function publish() {
    if (myScore === null) return;
    let member = localStorage.getItem("roast-board-member");
    if (!member) {
      member = newReceipt().recovery;
      localStorage.setItem("roast-board-member", member);
    }
    const { id } = await post<{ id: string }>("leaderboard-entry", { board, score: myScore, member });
    setMe(id);
    await readBoard(board);
  }

  return <>
    <h1 className="display app-title">Challenge your friends</h1>
    <label>Your roast link <input className="chip" value={mine} onChange={(e) => setMine(e.target.value)} placeholder="Paste your share link" /></label>
    {!mine && <p><a href="/roast">Get your roast link</a></p>}
    <section className="card" style={{ padding: 22, marginBlock: 20 }}>
      <h2 className="display">Compare scores</h2>
      <label>Friend&apos;s roast link <input className="chip" value={friend} onChange={(e) => setFriend(e.target.value)} placeholder="Paste their share link" /></label>
      {myScore !== null && theirScore !== null && <div>
        <p>You scored <b>{myScore}</b>. Your friend scored <b>{theirScore}</b>.</p>
        <button className="btn ink" disabled={busy} onClick={() => action(async () => {
          downloadCard(await renderComparison([myScore, theirScore], ["You", "Your friend"]), "brain-rot-showdown.png");
          track("share");
        })}>Download comparison card</button>
      </div>}
    </section>
    {!FREE_BETA && <section className="card" style={{ padding: 22 }}>
      <h2 className="display">Leaderboards</h2>
      <p>Joining is optional. Boards show self-reported scores and generated aliases. College and city boards reset each Sunday UTC.</p>
      <label>Board <select className="chip" value={kind} onChange={(e) => { setKind(e.target.value as Board["kind"]); setEntries(undefined); setMe(""); }}>
        <option value="friends">Friends</option><option value="college">College</option><option value="city">City</option>
      </select></label>{" "}
      {kind === "friends" ? <>
        <label>Group code <input className="chip" value={code} onChange={(e) => { setCode(e.target.value); setEntries(undefined); }} /></label>{" "}
        <button className="chip" disabled={busy} onClick={() => action(async () => {
          const result = await post<{ code: string }>("group", {});
          setCode(result.code);
          await readBoard({ kind: "friends", code: result.code });
        })}>Create group</button>{" "}
        {ready && <button className="chip" onClick={() => action(async () => {
          const url = location.origin + "/community#group=" + code.trim();
          await navigator.clipboard.writeText(url);
          setStatus("Group invite copied.");
        })}>Copy invite</button>}
      </> : <label>{kind === "college" ? "College name" : "City name"} <input className="chip" value={place} onChange={(e) => { setPlace(e.target.value); setEntries(undefined); }} maxLength={65} /></label>}
      <div style={{ marginBlock: 16 }}>
        <button className="chip" disabled={!ready || busy} onClick={() => action(() => readBoard(board))}>View board</button>{" "}
        <button className="btn pink" disabled={!ready || myScore === null || busy} onClick={() => action(publish)}>Publish my score</button>{" "}
        <button className="chip" disabled={!ready || busy} onClick={() => action(async () => {
          const member = localStorage.getItem("roast-board-member");
          if (member) await post("leaderboard-remove", { board, score: 0, member });
          setMe("");
          await readBoard(board);
        })}>Remove my score</button>
      </div>
      {entries && (entries.length ? <ol>{entries.map((entry) => <li key={entry.id}>{entry.id === me ? "You" : "Player " + entry.id.slice(0, 6)} · {entry.score}/100</li>)}</ol> : <p>No scores yet.</p>)}
    </section>}
    {status && <p role="status">{status}</p>}
  </>;
}
