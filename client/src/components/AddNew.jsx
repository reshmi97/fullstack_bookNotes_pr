import React,{useState} from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import style from "./AddNew.module.css";
import { apiUrl } from "../api";

function AddNew() {
    const [bookname,setname]=useState("");
    const [isbn,setisbn]=useState("");
    const [dateofread,setdateofread]=useState("");
    const [rating,setrating]=useState("");
    const [bookauthor,setauthor]=useState("");
    const [summary, setsummary]=useState("");
    const [notes, setnotes]=useState("");
    const [error, setError]=useState("");

    const navigate=useNavigate();

    function handlename(e){
        setname(e.target.value);
    }

    function handleisbn(e){
        setisbn(e.target.value);
    }

    function handledateofread(e){
        setdateofread(e.target.value);
    }

    function handlerating(e){
        setrating(e.target.value);
    }

    function handleauthor(e){
        setauthor(e.target.value);
    }
    function handlesummary(e){
        setsummary(e.target.value);
    }

    function handlenotes(e){
        setnotes(e.target.value);
    }

    async function onSubmitForm(e){
        e.preventDefault();
        try {
            const body={bookname,isbn,dateofread,rating,bookauthor,summary,notes};
            const response =await fetch(apiUrl("/add"),{
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify(body)
            });
            if (!response.ok) {
                throw new Error(`Failed to add note (${response.status}).`);
            }
            navigate("/allnotes");
        } catch (err ) {
            console.error(err);
            setError("Could not save this note. Check the API connection and try again.");
        }
    }

    return (
        <div>
            <Header />
            <h1 className={style.heading}>Add New Book</h1>
            <form onSubmit={onSubmitForm}>
                {error && <p role="alert">{error}</p>}
                <input className={style['feedback-input']} autoFocus name="bookname" autoComplete="off" placeholder="Book Name" onChange={handlename}/>
                <input className={style['feedback-input']} name="isbn" autoComplete="off" placeholder="ISBN" required onChange={handleisbn}/>
                <input className={style['feedback-input']} name="dateofread" autoComplete="off" placeholder="Date Read" required onChange={handledateofread}/>
                <input className={style['feedback-input']} name="rating" type="number" step="1" autoComplete="off" placeholder="Rating" required onChange={handlerating}/>
                <input className={style['feedback-input']} name="bookauthor" autoComplete="off" placeholder="Book Author" onChange={handleauthor}/>
                <textarea className={style['feedback-input']} name="summary" autoComplete="off" placeholder="Summary" required onChange={handlesummary}></textarea>
                <textarea className={style['feedback-input']} name="notes" autoComplete="off" placeholder="Notes" required onChange={handlenotes}></textarea>

                <button type="submit" >ADD</button>
            </form>
        </div>
    )
}

export default AddNew;