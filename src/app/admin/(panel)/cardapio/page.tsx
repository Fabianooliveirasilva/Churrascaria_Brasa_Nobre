import { CategoryForm, ProductForm } from "@/components/admin/catalog-forms";
import { Panel } from "@/components/admin/form";
import { formatBRL } from "@/domain/money";
import { requireAdmin } from "@/server/require-admin";
import { listMenu } from "@/server/services/admin";

export const metadata = { title: "Cardápio (painel)" };

export default async function MenuAdminPage() {
  await requireAdmin();
  const menu = await listMenu();
  const categories = menu.map(({ id, name }) => ({ id, name }));
  return (
    <div className="grid gap-10">
      <h1 className="text-4xl">Cardápio</h1>
      <Panel title="Nova categoria">
        <CategoryForm />
      </Panel>
      {menu.map((category) => (
        <section
          key={category.id}
          aria-labelledby={`cat-${category.id}`}
          className="grid gap-2"
        >
          <h2 id={`cat-${category.id}`} className="text-2xl">
            {category.name}
          </h2>
          {category.active ? null : (
            <p className="text-copper-300">
              Categoria desativada: não aparece no site.
            </p>
          )}
          <Panel title={`Editar categoria ${category.name}`}>
            <CategoryForm category={category} />
          </Panel>
          {category.products.map((product) => (
            <Panel
              key={product.id}
              title={`Editar ${product.name}`}
              note={[
                formatBRL(product.priceCents),
                !product.active && "desativado",
                !product.available && "indisponível hoje",
              ]
                .filter(Boolean)
                .join(", ")}
            >
              <ProductForm
                product={product}
                categoryId={category.id}
                categories={categories}
              />
            </Panel>
          ))}
          <Panel title="Novo produto">
            <ProductForm categoryId={category.id} categories={categories} />
          </Panel>
        </section>
      ))}
    </div>
  );
}
