export function validate(schema, source = "body") {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map(
                (issue) => issue.message
            );
            return res.status(400).json({ message: errors[0], errors });
        }

        req[source] = result.data;
        next();
    };
}
