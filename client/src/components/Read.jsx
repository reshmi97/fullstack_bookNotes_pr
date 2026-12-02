import React, { useCallback, useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import Header from "./Header";
import style from "./Read.module.css";
import { apiUrl } from "../api";

function Read() {
    const { id } = useParams();
    const [book, setbook] = useState({});
    const nevigate=useNavigate();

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

    async function deletenote() {
        try {
            const response = await fetch(apiUrl(`/delete/${id}`), { method: "DELETE" });
            if (!response.ok) {
                throw new Error(`Failed to delete book (${response.status}).`);
            }
            nevigate("/allnotes");
        } catch (err) {
            console.error(err);
        }
    }

    return (
        <div>
            <Header />
            <div className={style.bookInfo}>
                <div className={style.bookdetail}>
                    <img className={style.readimg} src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`} alt={`${book.bookname || "Book"} cover`} />
                    <h2 className={style.bookName}>
                        {book.bookname}
                    </h2>
                    <p className={style.isbn}>ISBN: {book.isbn}
                    </p>
                    <p className={style.dateOfRead}>Date Read:{book.dateofread}
                    </p>
                    <p className={style.bookauthor}>Author: {book.bookauthor}
                    </p>
                    <p className={style.rating}>Rating: {book.rating}
                    </p>
                </div>
                <div className={style.text}>
                    <p className={style.summary}>
                        {book.summary}
                    </p>
                    <h3>Notes:</h3>
                    <p className={style.notes}>
                        {book.notes}
                    </p>
                </div>
            </div>
            <div className={style.actions}>
                <button className="btn btn-primary"><NavLink to={`/edit/${book.id}`} className={style.navlink}>Edit</NavLink></button>
                <button className={`btn btn-danger fs-5 fw-bold `}  onClick={deletenote}>Delete</button>
                <button className="btn btn-success"><NavLink to="/allnotes" className={style.navlink}>Go Back</NavLink></button>
            </div>
        </div>

    )
};

export default Read;