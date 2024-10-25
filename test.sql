SELECT
    JSON_OBJECT(
        'id',
        u.id,
        'username',
        u.username,
        'fullname',
        u.fullname,
        'reported_loans',
        IF(
            COUNT(DISTINCT rpl.id) > 0,
            JSON_ARRAYAGG(
                DISTINCT JSON_OBJECT(
                    'loan_approvals',
                    COALESCE(
                        JSON_ARRAY(),
                        JSON_ARRAY()
                    ),
                    'id',
                    rpl.id,
                    'document_number',
                    rpl.document_number,
                    'los_document_number',
                    rpl.los_document_number,
                    'review_type',
                    rpl.review_type
                )
            ),
            JSON_ARRAY()
        )
    )
FROM
    users u
    LEFT JOIN loans rpl ON rpl.reported_by_id = u.id
    LEFT JOIN loan_approvals la ON la.loan_id = rpl.id
    LEFT JOIN loan_progress_types lpt ON lpt.id = la.loan_progress_type_id
GROUP BY
    u.id