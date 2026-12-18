"use client";

import React, { useState } from "react";

interface CateringRow {
  item: string;
  price: string;
}

interface CateringSection {
  title: string;
  note?: string;
  rows: CateringRow[];
}

const CATERING_SECTIONS: CateringSection[] = [
  {
    title: "🥗 Starters — Vegetarian",
    note: "Min 1 kg per item",
    rows: [
      { item: "Crispy Corn", price: "$45/kg" },
      { item: "Paneer 65", price: "$65/kg" },
      { item: "Gobi 65 / Chilli Gobi", price: "$49/kg" },
      { item: "Baby Corn Manchurian", price: "$49/kg" },
      { item: "Chilli Paneer", price: "$65/kg" },
      { item: "Hara Bhara Kebab", price: "$55/kg" },
    ],
  },
  {
    title: "🍗 Starters — Non-Vegetarian",
    note: "Min 1 kg per item",
    rows: [
      { item: "Chicken 65", price: "$60/kg" },
      { item: "Chilli Chicken", price: "$60/kg" },
      { item: "Chicken 555", price: "$65/kg" },
      { item: "Dragon Chicken", price: "$65/kg" },
      { item: "Chicken Sukka (Bone-in)", price: "$60/kg" },
      { item: "Mutton Sukka", price: "$85/kg" },
      { item: "Apollo Fish", price: "$75/kg" },
      { item: "Loose Prawns", price: "$85/kg" },
    ],
  },
  {
    title: "🍛 Curries — Vegetarian",
    note: "Min 1 kg per item",
    rows: [
      { item: "Paneer Butter Masala", price: "$55/kg" },
      { item: "Kadai Paneer", price: "$55/kg" },
      { item: "Palak Paneer", price: "$55/kg" },
      { item: "Dal Tadka / Dal Makhani", price: "$40/kg" },
      { item: "Gutti Vankaya (Eggplant)", price: "$50/kg" },
      { item: "Mixed Veg Curry", price: "$45/kg" },
    ],
  },
  {
    title: "🍖 Curries — Non-Vegetarian",
    note: "Min 1 kg per item",
    rows: [
      { item: "Butter Chicken", price: "$65/kg" },
      { item: "Chicken Tikka Masala", price: "$65/kg" },
      { item: "Andhra Chicken Curry (Bone-in)", price: "$60/kg" },
      { item: "Gongura Chicken Curry", price: "$65/kg" },
      { item: "Mutton Rogan Josh", price: "$85/kg" },
      { item: "Andhra Mutton Curry (Bone-in)", price: "$85/kg" },
      { item: "Gongura Mutton Curry", price: "$90/kg" },
      { item: "Fish Malabar Curry", price: "$75/kg" },
    ],
  },
  {
    title: "🍚 Rice & Breads",
    rows: [
      { item: "Plain Rice", price: "$20/kg" },
      { item: "Zaffrani Bhagara Rice", price: "$30/kg" },
      { item: "Roti / Butter Roti (packs of 10)", price: "$25" },
      { item: "Naan / Butter Naan (packs of 10)", price: "$28" },
    ],
  },
  {
    title: "Add-Ons",
    rows: [
      { item: "Raita", price: "$15/kg" },
      { item: "Mirchi Ka Salan", price: "$18/kg" },
      { item: "Sambhar", price: "$18/kg" },
      { item: "Ulavacharu", price: "$18/kg" },
      { item: "Pickle + Podi", price: "$10" },
    ],
  },
];

const BIRYANI_ROWS = [
  { item: "Mix Veg Biryani", family: "$59", half: "$69", full: "$130", handi: "$250" },
  { item: "Jackfruit Biryani", family: "$62", half: "$72", full: "$135", handi: "$285" },
  { item: "Kaju Paneer Biryani", family: "$69", half: "$79", full: "$155", handi: "$315" },
  { item: "Chicken Dum Biryani", family: "$69", half: "$79", full: "$159", handi: "$320" },
  { item: "Mutton Dum Biryani", family: "$79", half: "$89", full: "$169", handi: "$360" },
];

export function CateringMenuAccordions() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const toggle = (idx: number) => setOpenIdx((prev) => (prev === idx ? null : idx));

  return (
    <>
      {CATERING_SECTIONS.map((sec, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={sec.title} className="accordion-item reveal">
            <div
              className={`accordion-header${isOpen ? " active" : ""}`}
              onClick={() => toggle(idx)}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
            >
              <h3>
                {sec.title}{" "}
                {sec.note && (
                  <span style={{ color: "#888", fontSize: "0.8rem", fontWeight: 400, fontFamily: "'Lato',sans-serif" }}>
                    — {sec.note}
                  </span>
                )}
              </h3>
              <span className="accordion-icon">+</span>
            </div>
            <div className="accordion-body" style={{ display: isOpen ? "block" : "none" }}>
              <table className="catering-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {sec.rows.map((r) => (
                    <tr key={r.item}>
                      <td>{r.item}</td>
                      <td className="price-col">{r.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      <div className="accordion-item reveal">
        <div
          className={`accordion-header${openIdx === CATERING_SECTIONS.length ? " active" : ""}`}
          onClick={() => toggle(CATERING_SECTIONS.length)}
          role="button"
          tabIndex={0}
          aria-expanded={openIdx === CATERING_SECTIONS.length}
        >
          <h3>🍛 Biryanis (Catering Sizes)</h3>
          <span className="accordion-icon">+</span>
        </div>
        <div
          className="accordion-body"
          style={{ display: openIdx === CATERING_SECTIONS.length ? "block" : "none" }}
        >
          <table className="catering-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Family Pack</th>
                <th>Half Bucket</th>
                <th>Full Bucket</th>
                <th>Full Handi</th>
              </tr>
            </thead>
            <tbody>
              {BIRYANI_ROWS.map((r) => (
                <tr key={r.item}>
                  <td>{r.item}</td>
                  <td className="price-col">{r.family}</td>
                  <td className="price-col">{r.half}</td>
                  <td className="price-col">{r.full}</td>
                  <td className="price-col">{r.handi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
