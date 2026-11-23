-- Fotos dos produtos: o app passou a apagar a foto antiga quando ela não é
-- mais usada (produto excluído ou foto trocada). Para isso, cada usuário
-- precisa poder ver e apagar os arquivos da própria pasta: products/<user_id>/...
-- As regras só somam permissões sobre a própria pasta; regras já existentes
-- no bucket continuam valendo. Pode ser rodada mais de uma vez
drop policy if exists "Users can read their own product images" on storage.objects;
create policy "Users can read their own product images"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'products'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete their own product images" on storage.objects;
create policy "Users can delete their own product images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'products'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
