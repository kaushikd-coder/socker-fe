import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";

import {
  fetchBrands,
  selectAllBrands,
  selectBrandsStatus,
  selectBrandsError,
} from "../features/brands/brandsSlice";

import CreateBrandModal from "../features/brands/CreateBrandModal";
import CreateOutletModal from "../features/outlets/CreateOutletModal.tsx";

import {
  fetchOutletsForBrandThunk,
  selectAllOutletsByBrand,
  selectAllOutletMetaByBrand,
  updateOutletThunk,
  deleteOutletThunk,

} from "../features/outlets/outletSlice.ts";

const BrandsPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { user } = useSelector((state: RootState) => state.auth);


  const [openBrandId, setOpenBrandId] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [showCreateOutletModal, setShowCreateOutletModal] = useState(false);
  const [activeBrandForOutlet, setActiveBrandForOutlet] = useState<string | null>(null);

  const brands = useSelector(selectAllBrands);
  const status = useSelector(selectBrandsStatus);
  const error = useSelector(selectBrandsError);


  const outletsByBrand = useSelector(selectAllOutletsByBrand);
  const outletMetaByBrand = useSelector(selectAllOutletMetaByBrand);


  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchBrands());
    }
  }, [dispatch, status]);

  const [data, setData] = useState([]);



  const [limit, setLimit] = useState(5);

  async function handleToggle(brandId: string) {
    const meta = outletMetaByBrand[brandId];


    setOpenBrandId((prev) => (prev === brandId ? null : brandId));

    setLimit(5)
    const res = await dispatch(
      fetchOutletsForBrandThunk({
        brandId,
        limit: 5,
        cursor: 0,
      })
    );

    console.log({ res })
    setData(res?.payload?.response.total);

  }

  function handleOpenOutletModal(brandId: string) {
    setActiveBrandForOutlet(brandId);
    setShowCreateOutletModal(true);
  }


  const [editingOutlet, setEditingOutlet] = useState<null | {
    _id: string;
    name: string;
    address: string;
  }>(null);

  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");

  function handleStartEdit(outlet: any) {
    setEditingOutlet(outlet);
    setEditName(outlet.name || "");
    setEditAddress(outlet.address || "");
  }

  async function handleSaveEdit(brandId: string) {
    if (!editingOutlet) return;

    await dispatch(
      updateOutletThunk({
        outletId: editingOutlet._id,
        updates: {
          name: editName,
          address: editAddress,
        },
      })
    );

    const res = await dispatch(
      fetchOutletsForBrandThunk({
        brandId,
        limit: 5,
        cursor: 0,
      })
    );

    setEditingOutlet(null);
  }

  function handleCancelEdit() {
    setEditingOutlet(null);
  }

  const handleDeleteOutlet = async (outletId: string, brandId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this outlet?"
    );
    if (!confirmed) return;

    try {
      await dispatch(deleteOutletThunk(outletId)).unwrap();
      console.log(
        `[socket] deleted outlet ${outletId} under brand ${brandId}`
      );

    } catch (err: any) {
      console.error("Delete failed:", err);
      alert(err || "Failed to delete outlet");
    }
  };

  const [brandPage, setBrandPage] = useState(1);
  const BRANDS_PER_PAGE = 5;

  const totalBrands = brands.length;
  const totalPages = Math.ceil(totalBrands / BRANDS_PER_PAGE);

  const start = (brandPage - 1) * BRANDS_PER_PAGE;
  const end = start + BRANDS_PER_PAGE;

  const visibleBrands = brands.slice(start, end);

  // helper functions for pagination
  function goPrev() {
    setBrandPage((p) => (p > 1 ? p - 1 : p));
  }

  function goNext() {
    setBrandPage((p) => (p < totalPages ? p + 1 : p));
  }


  return (
    <div className="w-full h-full bg-[var(--app-bg,#0F1624)] text-white p-4 flex flex-col gap-4">
      {/* PAGE HEADER */}
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold text-white">
            Brands & Outlets
          </h1>
          <p className="text-xs text-gray-400">
            Manage brands and view their outlets
          </p>
        </div>

        {/* CREATE BRAND BUTTON */}
        <button
          className="rounded-lg bg-blue-500/20 border border-blue-400/40 text-blue-200 text-sm font-medium px-3 py-1.5 hover:bg-blue-500/30 transition disabled:opacity-50"
          onClick={() => setShowCreateModal(true)}
          disabled={status === "loading"}
        >
          + New Brand
        </button>
      </div>

      {/* MAIN CONTENT CARD */}
      <div className="bg-[var(--panel-bg,#1B2437)] border border-[var(--panel-border,#2A344D)] rounded-xl p-3 flex-1 overflow-y-auto">
        {status === "loading" && (
          <div className="text-sm text-gray-300">Loading brands...</div>
        )}

        {status === "failed" && (
          <div className="text-sm text-red-400">
            {error || "Failed to load brands."}
          </div>
        )}

        {status === "succeeded" && brands.length === 0 && (
          <div className="text-sm text-gray-400">
            No brands yet. Create your first brand.
          </div>
        )}

        {status === "succeeded" && brands.length > 0 && (
          <ul className="flex flex-col gap-3">
            {visibleBrands.map((brand) => {
              // full list from redux cache
              const brandOutletsAll = outletsByBrand[brand._id] || [];

              // ui list: only first 5
              const brandOutlets = brandOutletsAll.slice(0, limit);

              const meta = outletMetaByBrand[brand._id] || {
                loaded: false,
                hasMore: false,
                cursorNext: 0,
              };

              console.log({ brandOutletsAll, showing: brandOutlets, meta });

              return (
                <li
                  key={brand._id}
                  className="rounded-lg border border-[var(--panel-border,#2A344D)] bg-[var(--panel-bg,#1B2437)]"
                >
                  {/* Brand header row */}
                  <button
                    onClick={() => handleToggle(brand._id)}
                    className="w-full flex items-start justify-between p-4 text-left hover:bg-white/5 rounded-lg transition"
                  >
                    <div className="flex flex-col">
                      <span className="text-base font-medium text-white">
                        {brand.name}
                      </span>

                      <span className="text-[11px] text-gray-400">
                        Brand ID:{" "}
                        <span className="font-mono">
                          {brand._id.slice(0, 8)}…
                        </span>
                        {brand.createdAt && (
                          <>
                            {"  •  Created "}
                            {new Date(brand.createdAt).toLocaleString()}
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <span>
                        {openBrandId === brand._id ? "Hide" : "View"} outlets
                      </span>
                      <span className="text-gray-500">
                        {openBrandId === brand._id ? "▲" : "▼"}
                      </span>
                    </div>
                  </button>

                  {/* Expanded outlets section */}
                  {openBrandId === brand._id && (
                    <div className="border-t border-[var(--panel-border,#2A344D)] p-4 text-sm text-gray-200">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-[13px] text-gray-400">
                          Outlets for{" "}
                          <span className="text-white font-medium">
                            {brand.name}
                          </span>
                        </div>

                        {/* Admin-only: Add Outlet */}
                        {user?.role === "admin" && (
                          <button
                            className="rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[12px] font-medium px-2.5 py-1 hover:bg-emerald-500/30 transition"
                            onClick={() => handleOpenOutletModal(brand._id)}
                          >
                            + Add Outlet
                          </button>
                        )}
                      </div>

                      {/* table header */}
                      <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 text-[11px] text-gray-400 px-2">
                        <div>Name</div>
                        <div>City</div>
                        <div>Status</div>
                        <div className="text-right">Actions</div>
                      </div>

                      {/* outlet rows */}
                      <div className="mt-2 flex flex-col divide-y divide-[var(--panel-border,#2A344D)] border border-[var(--panel-border,#2A344D)] rounded-md overflow-hidden">
                        {/* empty state */}
                        {meta.loaded && brandOutletsAll.length === 0 && (
                          <div className="text-[12px] text-gray-500 px-2 py-4 text-center">
                            No outlets yet.
                          </div>
                        )}

                        {brandOutlets.map((outlet) => (
                          <div
                            key={outlet._id}
                            className="grid grid-cols-[1fr_auto_auto_auto] gap-3 items-center text-[12px] text-gray-200 px-2 py-2"
                          >
                            <div className="truncate">{outlet.name}</div>

                            {/* TODO: replace with real city field later */}
                            <div>{outlet.address}</div>

                            <div className="text-emerald-400 text-[11px]">
                              Open
                            </div>

                            <div className="text-right">
                              {user?.role === "admin" && (
                                <>
                                  <button className="text-[11px] text-blue-300 hover:underline"
                                    onClick={() => handleStartEdit(outlet)}
                                  >
                                    Edit
                                  </button>
                                  <span className="text-gray-600 select-none">|</span>

                                  <button
                                    className="text-[11px] text-red-400 hover:underline"
                                    onClick={() => handleDeleteOutlet(outlet._id, outlet.brand)}
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Editing the Outlet  */}
                      {editingOutlet && (
                        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                          <div className="w-full max-w-sm rounded-lg border border-[var(--panel-border,#2A344D)] bg-[var(--panel-bg,#1B2437)] p-4 shadow-xl">
                            <h2 className="text-white text-sm font-semibold mb-3">
                              Edit Outlet
                            </h2>

                            <label className="text-[11px] text-gray-400 block mb-1">
                              Name
                            </label>
                            <input
                              className="w-full bg-transparent text-white text-sm rounded-md border border-white/20 px-2 py-1 mb-3 outline-none focus:border-blue-400"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />

                            <label className="text-[11px] text-gray-400 block mb-1">
                              Address
                            </label>
                            <input
                              className="w-full bg-transparent text-white text-sm rounded-md border border-white/20 px-2 py-1 mb-4 outline-none focus:border-blue-400"
                              value={editAddress}
                              onChange={(e) => setEditAddress(e.target.value)}
                            />

                            <div className="flex justify-end gap-2">
                              <button
                                onClick={handleCancelEdit}
                                className="text-[11px] px-2 py-1 rounded-md border border-white/20 text-gray-300 hover:bg-white/10"
                              >
                                Cancel
                              </button>
                              <button
                                onClick={() => handleSaveEdit(brand._id)}
                                className="text-[11px] px-2 py-1 rounded-md border border-blue-400 text-blue-300 hover:bg-blue-500/10"
                              >
                                Save
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* pagination / load more */}
                      {(meta.hasMore && brandOutletsAll.length > 5) && (
                        <div className="flex justify-center mt-3">
                          <button
                            className="text-[11px] text-gray-400 hover:text-white hover:underline"
                            onClick={() => {
                              setLimit((prev) => prev + 5);
                              dispatch(
                                fetchOutletsForBrandThunk({
                                  brandId: brand._id,
                                  limit: 10,
                                  cursor: meta.cursorNext,
                                })
                              );
                            }}
                          >
                            Load more outlets…
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}


            {visibleBrands.length > 5 && (
              <>
                {/* Brand pagination footer */}
                <div className="flex items-center justify-between mt-4 text-[12px] text-gray-400">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={goPrev}
                      disabled={brandPage === 1}
                      className={`px-2 py-1 rounded-md border border-[var(--panel-border,#2A344D)] text-[11px] ${brandPage === 1
                        ? "text-gray-600 cursor-not-allowed"
                        : "text-gray-200 hover:bg-white/10"
                        }`}
                    >
                      Prev
                    </button>

                    <span className="text-[11px] text-gray-500">
                      Page{" "}
                      <span className="text-white">{brandPage}</span> /{" "}
                      <span className="text-white">{totalPages || 1}</span>
                    </span>

                    <button
                      onClick={goNext}
                      disabled={brandPage === totalPages || totalPages === 0}
                      className={`px-2 py-1 rounded-md border border-[var(--panel-border,#2A344D)] text-[11px] ${brandPage === totalPages || totalPages === 0
                        ? "text-gray-600 cursor-not-allowed"
                        : "text-gray-200 hover:bg-white/10"
                        }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}

          </ul>
        )}
      </div>

      {/* BRAND CREATE MODAL */}
      {showCreateModal && (
        <CreateBrandModal onClose={() => setShowCreateModal(false)} />
      )}

      {/* OUTLET CREATE MODAL */}
      {showCreateOutletModal && activeBrandForOutlet && (
        <CreateOutletModal
          brandId={activeBrandForOutlet}
          onClose={() => {
            setShowCreateOutletModal(false);
            setActiveBrandForOutlet(null);
          }}
        />
      )}


    </div>
  );
};

export default BrandsPage;
