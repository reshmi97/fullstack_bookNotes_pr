import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "./Header";
import style from "./AddNew.module.css";
import { apiUrl } from "../api";

function Modifies() {

    const { id } = useParams();

    const [book, setbook] = useState({});

    const [bookname, setname] = useState("");
    const [isbn, setisbn] = useState("");
    const [dateofread, setdateofread] = useState("");
    const [rating, setrating] = useState("");
    const [bookauthor, setauthor] = useState("");
    const [summary, setsummary] = useState("");
    const [notes, setnotes] = useState("");

    const nevigate = useNavigate();

    const getbook = useCallback(async () => {
        try {
            const response = await fetch(apiUrl(`/read/${id}`));
            if (!response.ok) {
                throw new Error(`Failed to load book (${response.status}).`);
            }
            const data = await response.json();
            setbook(data);
        } catch (err) {
            console.error(err);
        }
    }, [id]);

    useEffect(() => {
        getbook();
    }, [getbook]);

    useEffect(() => {
        if (book && book.bookname) {
            setname(book.bookname);
            setisbn(book.isbn);
            setdateofread(book.dateofread);
            setrating(book.rating);
            setauthor(book.bookauthor);
            setsummary(book.summary);
            setnotes(book.notes);
        }
    }, [book]);

    async function update(e) {
            e.preventDefault();
        try {
            const body = {id, bookname, isbn, dateofread, rating, bookauthor, summary, notes };
            const response = await fetch(apiUrl("/update"), {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            })
            if (!response.ok) {
                throw new Error(`Failed to update book (${response.status}).`);
            }
            nevigate(`/read/${id}`);
        } catch (err) {
            console.error(err);
        }
    }

    return (
        <div>
            <Header />
            <h1 className={style.heading}>Edit Notes</h1>
            <form onSubmit={update}>
                <input className={style['feedback-input']} name="bookname" value={bookname} onChange={(e) => { setname(e.target.value) }} />
                <input className={style['feedback-input']} name="isbn" value={isbn} onChange={(e) => { setisbn(e.target.value) }} />
                <input className={style['feedback-input']} name="dateofread" value={dateofread} onChange={(e) => { setdateofread(e.target.value) }} />
                <input className={style['feedback-input']} name="rating" type="number" step="1" value={rating} onChange={(e) => { setrating(e.target.value) }} />
                <input className={style['feedback-input']} name="bookauthor" value={bookauthor} onChange={(e) => { setauthor(e.target.value) }} />
                <textarea className={style['feedback-input']} name="summary" onChange={(e) => { setsummary(e.target.value) }} value={summary}></textarea>
                <textarea className={style['feedback-input']} name="notes" onChange={(e) => { setnotes(e.target.value) }} value={notes}></textarea>
                <button type="submit">UPDATE</button>
            </form>
        </div>
    )
};

export default Modifies;

