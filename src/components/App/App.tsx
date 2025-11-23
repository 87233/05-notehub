import css from "./App.module.css";
import NoteList from "../NoteList/NoteList";
import SearchBox from "../SearchBox/SearchBox";
import Pagination from "../Pagination/Pagination";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Modal from "../Modal/Modal";
import NoteForm from "../NoteForm/NoteForm";
import { fetchNotes } from "../../services/noteService";
import useModalControl from "../../hooks/useModalControl";

import type {
  FetchNotesParams,
  FetchNotesResponse,
} from "../../services/noteService";

import React from "react";
import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";

function App() {
  const [params, setParams] = useState<FetchNotesParams>({
    search: "",
    page: 1,
    sortBy: "created",
  });

  const { data, isLoading, isSuccess, isError } = useQuery<
    FetchNotesResponse,
    Error
  >({
    queryKey: ["notes", params.search, params.sortBy, params.page],
    queryFn: () => fetchNotes(params),
    staleTime: 1000 * 60 * 4,
    placeholderData: keepPreviousData,
  });

  const debounceSearch = useDebouncedCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setParams((prev) => ({
        ...prev,
        search: event.target.value,
        page: 1,
      }));
    },
    300
  );

  const createNoteModal = useModalControl();

  return (
    <div className={css.app}>
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          className: "toast-container",
          style: {
            zIndex: 9999,
          },
        }}
      />
      <header className={css.toolbar}>
        <SearchBox search={params.search ?? ""} onChange={debounceSearch} />
        {isSuccess && data?.totalPages && data.totalPages > 1 && (
          <Pagination
            currentPage={params.page ?? 1}
            totalPages={data.totalPages}
            onPageChange={(page) => setParams((prev) => ({ ...prev, page }))}
          />
        )}

        <button className={css.button} onClick={createNoteModal.openModal}>
          Create note +
        </button>
      </header>
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {data && !isLoading && <NoteList notes={data.notes} />}
      {createNoteModal.isModalOpen && (
        <Modal onClose={createNoteModal.closeModal}>
          <NoteForm onClose={createNoteModal.closeModal} />
        </Modal>
      )}
    </div>
  );
}

export default App;
