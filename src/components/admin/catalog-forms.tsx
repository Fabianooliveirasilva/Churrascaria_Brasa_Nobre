"use client";

import { FOOD_IMAGES } from "@/lib/images";
import { saveCategory, saveProduct } from "@/server/actions/admin";
import {
  AdminForm,
  AreaField,
  CheckField,
  SelectField,
  TextField,
  centsToInput,
  text,
} from "./form";

type Category = {
  id: string;
  name: string;
  sortOrder: number;
  active: boolean;
};
type Product = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  imagePath: string | null;
  pricingUnit: "UNIT" | "PORTION" | "WEIGHT_KG";
  priceCents: number;
  portionGrams: number | null;
  serves: string | null;
  sortOrder: number;
  available: boolean;
  availableOnline: boolean;
  active: boolean;
};

export function CategoryForm({ category }: { category?: Category }) {
  return (
    <AdminForm
      label={category ? `Editar categoria ${category.name}` : "Nova categoria"}
      action={saveCategory}
      resetOnSuccess={!category}
      toValue={(data) => ({
        id: category?.id,
        name: text(data, "name"),
        sortOrder: text(data, "sortOrder"),
        active: data.has("active"),
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label="Nome" defaultValue={category?.name} />
        <TextField
          name="sortOrder"
          label="Ordem"
          inputMode="numeric"
          defaultValue={category?.sortOrder ?? 0}
        />
      </div>
      <CheckField
        name="active"
        label="Ativa no site"
        defaultChecked={category?.active ?? true}
      />
    </AdminForm>
  );
}

export function ProductForm({
  product,
  categoryId,
  categories,
}: {
  product?: Product;
  categoryId: string;
  categories: { id: string; name: string }[];
}) {
  return (
    <AdminForm
      label={product ? `Editar ${product.name}` : "Novo produto"}
      action={saveProduct}
      resetOnSuccess={!product}
      toValue={(data) => ({
        id: product?.id,
        categoryId: text(data, "categoryId"),
        name: text(data, "name"),
        description: text(data, "description"),
        imagePath: text(data, "imagePath"),
        pricingUnit: text(data, "pricingUnit"),
        price: text(data, "price"),
        portionGrams: text(data, "portionGrams"),
        serves: text(data, "serves"),
        sortOrder: text(data, "sortOrder"),
        available: data.has("available"),
        availableOnline: data.has("availableOnline"),
        active: data.has("active"),
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label="Nome" defaultValue={product?.name} />
        <SelectField
          name="categoryId"
          label="Categoria"
          defaultValue={categoryId}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
      </div>
      <AreaField
        name="description"
        label="Descrição"
        defaultValue={product?.description}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField
          name="price"
          label="Preço (R$)"
          inputMode="decimal"
          defaultValue={product ? centsToInput(product.priceCents) : ""}
        />
        <SelectField
          name="pricingUnit"
          label="Cobrança"
          defaultValue={product?.pricingUnit ?? "PORTION"}
        >
          <option value="UNIT">Por unidade</option>
          <option value="PORTION">Por porção</option>
          <option value="WEIGHT_KG">Por quilo</option>
        </SelectField>
        <TextField
          name="portionGrams"
          label="Porção (g), se por quilo"
          inputMode="numeric"
          defaultValue={product?.portionGrams ?? ""}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField
          name="imagePath"
          label="Foto"
          defaultValue={product?.imagePath ?? ""}
        >
          <option value="">Sem foto</option>
          {FOOD_IMAGES.map((image) => (
            <option key={image.src} value={image.src}>
              {image.alt}
            </option>
          ))}
        </SelectField>
        <TextField
          name="serves"
          label="Serve (ex.: serve 2)"
          defaultValue={product?.serves ?? ""}
        />
        <TextField
          name="sortOrder"
          label="Ordem"
          inputMode="numeric"
          defaultValue={product?.sortOrder ?? 0}
        />
      </div>
      <div className="flex flex-wrap gap-x-6">
        <CheckField
          name="available"
          label="Disponível hoje"
          defaultChecked={product?.available ?? true}
        />
        <CheckField
          name="availableOnline"
          label="Vende online"
          defaultChecked={product?.availableOnline ?? true}
        />
        <CheckField
          name="active"
          label="Ativo no site"
          defaultChecked={product?.active ?? true}
        />
      </div>
    </AdminForm>
  );
}
