const getPaginationParams = (req) => {
  let page = 1;
  let pageSize = 20;

  if (req.query.page) {
    const parsedPage = parseInt(req.query.page, 10);
    if (!Number.isNaN(parsedPage) && parsedPage > 0) {
      page = parsedPage;
    } else {
      const err = new Error('Invalid page parameter');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }
  }

  if (req.query.pageSize) {
    const parsedPageSize = parseInt(req.query.pageSize, 10);
    if (!Number.isNaN(parsedPageSize) && parsedPageSize > 0) {
      pageSize = parsedPageSize > 100 ? 100 : parsedPageSize;
    } else {
      const err = new Error('Invalid pageSize parameter');
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }
  }

  const skip = (page - 1) * pageSize;
  const take = pageSize;

  return { page, pageSize, skip, take };
};

const buildPaginationMeta = (page, pageSize, total) => {
  return {
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize)
    }
  };
};

module.exports = {
  getPaginationParams,
  buildPaginationMeta
};
