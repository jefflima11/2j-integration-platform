export const allSuppliers = `
    select * from twojsystem.vw_fornecedor
`;

export const verifyObjects = `
    select
        owner,
        object_name,
        object_type,
        created,
        status
        
    from 
        all_objects
    where 
        owner = 'TWOJSYSTEM'
        and object_type <> 'INDEX'
    order by
        object_type
`;